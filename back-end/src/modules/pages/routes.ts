import { Router } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { pageConfigSchema, createEmptyPageConfig } from '@repo/shared';
import { prisma } from '../../lib/prisma';
import { cacheDel, pageCacheKey } from '../../lib/redis';
import {
  asyncHandler,
  AuthRequest,
  AppError,
  getTenantId,
  requireRoles,
} from '../../middleware';

const router = Router();

const createPageSchema = z.object({
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
  title: z.string().min(1).max(100),
  config: pageConfigSchema.optional(),
});

const updatePageSchema = z.object({
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().min(1).max(100).optional(),
  config: pageConfigSchema.optional(),
});

async function getPageForTenant(pageId: string, tenantId: string | null) {
  if (!tenantId) throw new AppError(400, 'Tenant required');
  const page = await prisma.page.findFirst({
    where: { id: pageId, tenantId },
  });
  if (!page) throw new AppError(404, 'Page not found');
  return page;
}

function toJson(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function paramId(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

router.get(
  '/',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR', 'VIEWER'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    if (!tenantId) throw new AppError(400, 'Tenant required');

    const pages = await prisma.page.findMany({
      where: { tenantId },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    res.json({ pages });
  })
);

router.get(
  '/:id',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR', 'VIEWER'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    const page = await getPageForTenant(paramId(req.params.id), tenantId);
    res.json({ page });
  })
);

router.post(
  '/',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    if (!tenantId) throw new AppError(400, 'Tenant required');

    const data = createPageSchema.parse(req.body);
    const config = data.config || createEmptyPageConfig(data.title);

    const page = await prisma.page.create({
      data: {
        tenantId,
        slug: data.slug,
        title: data.title,
        config: toJson(config),
      },
    });
    res.status(201).json({ page });
  })
);

router.patch(
  '/:id',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    await getPageForTenant(paramId(req.params.id), tenantId);
    const data = updatePageSchema.parse(req.body);

    const page = await prisma.page.update({
      where: { id: paramId(req.params.id) },
      data: {
        ...data,
        config: data.config ? toJson(data.config) : undefined,
      },
    });

    if (data.config) {
      const latestVersion = await prisma.pageVersion.findFirst({
        where: { pageId: page.id },
        orderBy: { version: 'desc' },
      });
      await prisma.pageVersion.create({
        data: {
          pageId: page.id,
          config: toJson(data.config),
          version: (latestVersion?.version || 0) + 1,
          createdBy: req.user!.userId,
        },
      });
    }

    res.json({ page });
  })
);

router.delete(
  '/:id',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    const page = await getPageForTenant(paramId(req.params.id), tenantId);

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId! } });
    if (tenant) {
      await cacheDel(pageCacheKey(tenant.wechatAppId, page.slug));
    }

    await prisma.page.delete({ where: { id: page.id } });
    res.status(204).send();
  })
);

router.post(
  '/:id/publish',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    const page = await getPageForTenant(paramId(req.params.id), tenantId);
    const config = pageConfigSchema.parse(page.config);

    const updated = await prisma.page.update({
      where: { id: page.id },
      data: {
        status: 'PUBLISHED',
        publishedConfig: toJson(config),
        publishedAt: new Date(),
      },
    });

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId! } });
    if (tenant) {
      await cacheDel(pageCacheKey(tenant.wechatAppId, page.slug));
    }

    res.json({ page: updated });
  })
);

router.post(
  '/:id/unpublish',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    const page = await getPageForTenant(paramId(req.params.id), tenantId);

    const updated = await prisma.page.update({
      where: { id: page.id },
      data: {
        status: 'DRAFT',
        publishedConfig: Prisma.DbNull,
        publishedAt: null,
      },
    });

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId! } });
    if (tenant) {
      await cacheDel(pageCacheKey(tenant.wechatAppId, page.slug));
    }

    res.json({ page: updated });
  })
);

router.post(
  '/:id/restore/:versionId',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    const page = await getPageForTenant(paramId(req.params.id), tenantId);

    const version = await prisma.pageVersion.findFirst({
      where: { id: paramId(req.params.versionId), pageId: page.id },
    });
    if (!version) throw new AppError(404, 'Version not found');

    const config = pageConfigSchema.parse(version.config);
    const updated = await prisma.page.update({
      where: { id: page.id },
      data: { config: toJson(config) },
    });

    const latestVersion = await prisma.pageVersion.findFirst({
      where: { pageId: page.id },
      orderBy: { version: 'desc' },
    });
    await prisma.pageVersion.create({
      data: {
        pageId: page.id,
        config: toJson(config),
        version: (latestVersion?.version || 0) + 1,
        createdBy: req.user!.userId,
      },
    });

    res.json({ page: updated });
  })
);

router.get(
  '/:id/versions',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR', 'VIEWER'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    await getPageForTenant(paramId(req.params.id), tenantId);

    const versions = await prisma.pageVersion.findMany({
      where: { pageId: paramId(req.params.id) },
      orderBy: { version: 'desc' },
      select: {
        id: true,
        version: true,
        createdAt: true,
        user: { select: { email: true, name: true } },
      },
    });
    res.json({ versions });
  })
);

router.get(
  '/:id/versions/:versionId',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR', 'VIEWER'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    await getPageForTenant(paramId(req.params.id), tenantId);

    const version = await prisma.pageVersion.findFirst({
      where: { id: paramId(req.params.versionId), pageId: paramId(req.params.id) },
      select: {
        id: true,
        version: true,
        config: true,
        createdAt: true,
        user: { select: { email: true, name: true } },
      },
    });
    if (!version) throw new AppError(404, 'Version not found');
    res.json({ version });
  })
);

export default router;
