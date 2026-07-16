import { Router } from 'express';
import { pageConfigSchema } from '@repo/shared';
import { prisma } from '../../lib/prisma';
import { cacheGet, cacheSet, pageCacheKey } from '../../lib/redis';
import { asyncHandler, AppError } from '../../middleware';

const router = Router();

function paramSlug(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

router.get(
  '/pages/:slug',
  asyncHandler(async (req, res) => {
    const appId = req.headers['x-wechat-appid'] as string;
    if (!appId) throw new AppError(400, 'X-Wechat-AppId header required');

    const slug = paramSlug(req.params.slug);
    const cacheKey = pageCacheKey(appId, slug);

    const cached = await cacheGet<{ config: unknown; title: string; slug: string }>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const tenant = await prisma.tenant.findUnique({
      where: { wechatAppId: appId, status: 'ACTIVE' },
    });
    if (!tenant) throw new AppError(404, 'Tenant not found');

    const page = await prisma.page.findFirst({
      where: {
        tenantId: tenant.id,
        slug,
        status: 'PUBLISHED',
      },
    });
    if (!page || !page.publishedConfig) throw new AppError(404, 'Page not found');

    const config = pageConfigSchema.parse(page.publishedConfig);
    const result = { slug: page.slug, title: page.title, config };

    await cacheSet(cacheKey, result, 300);
    res.json(result);
  })
);

export default router;
