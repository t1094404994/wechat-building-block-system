import { Router } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import {
  themeConfigSchema,
  createDefaultThemeConfig,
  validateThemeConfig,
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

const updateThemeSchema = z.object({
  themeConfig: themeConfigSchema,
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
    const themeConfig = tenant.themeConfig
      ? validateThemeConfig(tenant.themeConfig)
      : createDefaultThemeConfig();
    const publishedThemeConfig = tenant.publishedThemeConfig
      ? validateThemeConfig(tenant.publishedThemeConfig)
      : null;
    res.json({ themeConfig, publishedThemeConfig });
  })
);

router.patch(
  '/',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req)!;
    await getTenantOrThrow(tenantId);
    const { themeConfig } = updateThemeSchema.parse(req.body);

    const tenant = await prisma.tenant.update({
      where: { id: tenantId },
      data: { themeConfig: toJson(themeConfig) },
    });

    res.json({
      themeConfig: validateThemeConfig(tenant.themeConfig),
      publishedThemeConfig: tenant.publishedThemeConfig
        ? validateThemeConfig(tenant.publishedThemeConfig)
        : null,
    });
  })
);

router.post(
  '/publish',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenant = await getTenantOrThrow(getTenantId(req));
    const themeConfig = validateThemeConfig(tenant.themeConfig);

    const updated = await prisma.tenant.update({
      where: { id: tenant.id },
      data: { publishedThemeConfig: toJson(themeConfig) },
    });

    await cacheDel(appConfigCacheKey(tenant.wechatAppId));

    res.json({
      themeConfig: validateThemeConfig(updated.themeConfig),
      publishedThemeConfig: validateThemeConfig(updated.publishedThemeConfig),
    });
  })
);

export default router;
