import { Router } from 'express';
import {
  createDefaultAppConfig,
  createDefaultThemeConfig,
  parseAppConfigOrDefault,
  parseThemeConfigOrDefault,
} from '@repo/shared';
import { prisma } from '../../lib/prisma';
import { cacheGet, cacheSet, appConfigCacheKey } from '../../lib/redis';
import { asyncHandler, AppError } from '../../middleware';

const router = Router();

router.get(
  '/app',
  asyncHandler(async (req, res) => {
    const appId = req.headers['x-wechat-appid'] as string;
    if (!appId) throw new AppError(400, 'X-Wechat-AppId header required');

    const cacheKey = appConfigCacheKey(appId);
    const cached = await cacheGet<{
      appConfig: unknown;
      themeConfig: unknown;
    }>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const tenant = await prisma.tenant.findUnique({
      where: { wechatAppId: appId, status: 'ACTIVE' },
    });
    if (!tenant) throw new AppError(404, 'Tenant not found');

    const appConfig = tenant.publishedAppConfig
      ? parseAppConfigOrDefault(tenant.publishedAppConfig)
      : createDefaultAppConfig();
    const themeConfig = tenant.publishedThemeConfig
      ? parseThemeConfigOrDefault(tenant.publishedThemeConfig)
      : createDefaultThemeConfig();

    const result = { appConfig, themeConfig };
    await cacheSet(cacheKey, result, 300);
    res.json(result);
  })
);

export default router;
