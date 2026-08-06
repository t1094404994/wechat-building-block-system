import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { errorHandler, authMiddleware } from './middleware';
import authRoutes from './modules/auth/routes';
import tenantRoutes from './modules/tenants/routes';
import pageRoutes from './modules/pages/routes';
import componentRoutes from './modules/components/routes';
import wechatRoutes from './modules/wechat/routes';
import wechatAppRoutes from './modules/wechat/app-routes';
import previewRoutes from './modules/preview/routes';
import appConfigRoutes from './modules/app-config/routes';
import themeRoutes from './modules/theme/routes';
import assetRoutes, { serveAssetFile } from './modules/assets/routes';

export function createApp() {
  const app = express();

  app.use(cors({
    origin: env.corsOrigin.split(',').map((s) => s.trim()),
    credentials: true,
  }));
  app.use(express.json({ limit: '10mb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const api = express.Router();
  api.use('/auth', authRoutes);
  api.get('/assets/:id/file', serveAssetFile);
  api.use('/tenants', authMiddleware, tenantRoutes);
  api.use('/pages', authMiddleware, pageRoutes);
  api.use('/components', authMiddleware, componentRoutes);
  api.use('/app-config', authMiddleware, appConfigRoutes);
  api.use('/theme', authMiddleware, themeRoutes);
  api.use('/assets', authMiddleware, assetRoutes);
  api.use('/wechat/config', wechatRoutes);
  api.use('/wechat/config', wechatAppRoutes);
  api.use('/preview', authMiddleware, previewRoutes);

  app.use('/api/v1', api);
  app.use(errorHandler);

  return app;
}
