import { Router } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { createDefaultAppConfig, createDefaultThemeConfig } from '@repo/shared';
import { prisma } from '../../lib/prisma';
import { encrypt } from '../../lib/crypto';
import {
  asyncHandler,
  AuthRequest,
  AppError,
  getTenantId,
  requireRoles,
} from '../../middleware';

const router = Router();

const createTenantSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
  wechatAppId: z.string().min(1),
  wechatAppSecret: z.string().min(1),
});

const updateTenantSchema = createTenantSchema.partial();

function toJson(value: unknown): Prisma.InputJsonObject {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonObject;
}

router.get(
  '/',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN'),
  asyncHandler(async (req: AuthRequest, res) => {
    if (req.user!.role === 'SUPER_ADMIN') {
      const tenants = await prisma.tenant.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          slug: true,
          wechatAppId: true,
          status: true,
          createdAt: true,
          _count: { select: { pages: true, users: true } },
        },
      });
      res.json({ tenants });
      return;
    }

    const tenantId = getTenantId(req);
    if (!tenantId) throw new AppError(400, 'Tenant required');
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        id: true,
        name: true,
        slug: true,
        wechatAppId: true,
        status: true,
        createdAt: true,
        _count: { select: { pages: true, users: true } },
      },
    });
    res.json({ tenants: tenant ? [tenant] : [] });
  })
);

router.post(
  '/',
  requireRoles('SUPER_ADMIN'),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = createTenantSchema.parse(req.body);
    const defaultApp = createDefaultAppConfig();
    const defaultTheme = createDefaultThemeConfig();
    const tenant = await prisma.tenant.create({
      data: {
        name: data.name,
        slug: data.slug,
        wechatAppId: data.wechatAppId,
        wechatAppSecret: encrypt(data.wechatAppSecret),
        appConfig: toJson(defaultApp),
        themeConfig: toJson(defaultTheme),
      },
      select: {
        id: true,
        name: true,
        slug: true,
        wechatAppId: true,
        status: true,
        createdAt: true,
      },
    });
    res.status(201).json({ tenant });
  })
);

router.patch(
  '/:id',
  requireRoles('SUPER_ADMIN'),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = updateTenantSchema.parse(req.body);
    const tenant = await prisma.tenant.update({
      where: { id: Array.isArray(req.params.id) ? req.params.id[0] : req.params.id },
      data: {
        ...data,
        wechatAppSecret: data.wechatAppSecret ? encrypt(data.wechatAppSecret) : undefined,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        wechatAppId: true,
        status: true,
        createdAt: true,
      },
    });
    res.json({ tenant });
  })
);

export default router;
