import { Router } from 'express';
import {
  pageConfigSchema,
  createDefaultAppConfig,
  createDefaultThemeConfig,
  parseAppConfigOrDefault,
  parseThemeConfigOrDefault,
} from '@repo/shared';
import { prisma } from '../../lib/prisma';
import {
  asyncHandler,
  AuthRequest,
  AppError,
  getTenantId,
  requireRoles,
} from '../../middleware';

const router = Router();

function paramSlug(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

router.get(
  '/pages/:slug',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR', 'VIEWER'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    if (!tenantId) throw new AppError(400, 'Tenant required');

    const slug = paramSlug(req.params.slug);
    const page = await prisma.page.findFirst({
      where: { tenantId, slug },
    });
    if (!page) throw new AppError(404, 'Page not found');

    const mode = req.query.mode as string;
    const config =
      mode === 'published' && page.publishedConfig
        ? pageConfigSchema.parse(page.publishedConfig)
        : pageConfigSchema.parse(page.config);

    res.json({
      slug: page.slug,
      title: page.title,
      status: page.status,
      config,
    });
  })
);

router.get(
  '/app',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR', 'VIEWER'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    if (!tenantId) throw new AppError(400, 'Tenant required');

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new AppError(404, 'Tenant not found');

    const mode = req.query.mode as string;
    const usePublished = mode === 'published';

    const appConfig = usePublished
      ? parseAppConfigOrDefault(tenant.publishedAppConfig ?? createDefaultAppConfig())
      : parseAppConfigOrDefault(tenant.appConfig ?? createDefaultAppConfig());

    const themeConfig = usePublished
      ? parseThemeConfigOrDefault(tenant.publishedThemeConfig ?? createDefaultThemeConfig())
      : parseThemeConfigOrDefault(tenant.themeConfig ?? createDefaultThemeConfig());

    res.json({ appConfig, themeConfig });
  })
);

export default router;
