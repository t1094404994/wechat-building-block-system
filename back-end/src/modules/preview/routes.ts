import { Router } from 'express';
import { pageConfigSchema } from '@repo/shared';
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

export default router;
