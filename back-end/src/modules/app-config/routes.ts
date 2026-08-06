import { Router } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import {
  appConfigSchema,
  createDefaultAppConfig,
  validateAppConfig,
  parseAppConfigOrDefault,
} from '@repo/shared';
import { prisma } from '../../lib/prisma';
import { cacheDel, appConfigCacheKey } from '../../lib/redis';
import {
  asyncHandler,
  AuthRequest,
  AppError,
  getTenantId,
  requireRoles,
} from '../../middleware';

const router = Router();

const updateAppConfigSchema = z.object({
  appConfig: appConfigSchema,
});

async function getTenantOrThrow(tenantId: string | null) {
  if (!tenantId) throw new AppError(400, 'Tenant required');
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) throw new AppError(404, 'Tenant not found');
  return tenant;
}

function toJson(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

router.get(
  '/',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR', 'VIEWER'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenant = await getTenantOrThrow(getTenantId(req));
    const appConfig = parseAppConfigOrDefault(tenant.appConfig ?? createDefaultAppConfig());
    const publishedAppConfig = tenant.publishedAppConfig
      ? parseAppConfigOrDefault(tenant.publishedAppConfig)
      : null;

    if (!appConfigSchema.safeParse(tenant.appConfig).success) {
      await prisma.tenant.update({
        where: { id: tenant.id },
        data: { appConfig: toJson(appConfig) },
      });
    }

    res.json({ appConfig, publishedAppConfig });
  })
);

router.patch(
  '/',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req)!;
    await getTenantOrThrow(tenantId);
    const { appConfig } = updateAppConfigSchema.parse(req.body);

    const tenant = await prisma.tenant.update({
      where: { id: tenantId },
      data: { appConfig: toJson(appConfig) },
    });

    res.json({
      appConfig: validateAppConfig(tenant.appConfig),
      publishedAppConfig: tenant.publishedAppConfig
        ? parseAppConfigOrDefault(tenant.publishedAppConfig)
        : null,
    });
  })
);

router.post(
  '/publish',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenant = await getTenantOrThrow(getTenantId(req));
    const appConfig = parseAppConfigOrDefault(tenant.appConfig ?? createDefaultAppConfig());

    const updated = await prisma.tenant.update({
      where: { id: tenant.id },
      data: {
        appConfig: toJson(appConfig),
        publishedAppConfig: toJson(appConfig),
      },
    });

    await cacheDel(appConfigCacheKey(tenant.wechatAppId));

    res.json({
      appConfig: parseAppConfigOrDefault(updated.appConfig),
      publishedAppConfig: parseAppConfigOrDefault(updated.publishedAppConfig),
    });
  })
);

router.post(
  '/unpublish',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenant = await getTenantOrThrow(getTenantId(req));

    const updated = await prisma.tenant.update({
      where: { id: tenant.id },
      data: { publishedAppConfig: Prisma.DbNull },
    });

    await cacheDel(appConfigCacheKey(tenant.wechatAppId));

    res.json({
      appConfig: parseAppConfigOrDefault(updated.appConfig),
      publishedAppConfig: null,
    });
  })
);

export default router;
