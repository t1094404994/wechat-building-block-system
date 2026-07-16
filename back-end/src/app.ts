import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { errorHandler, authMiddleware } from './middleware';
import authRoutes from './modules/auth/routes';
import tenantRoutes from './modules/tenants/routes';
import pageRoutes from './modules/pages/routes';
import componentRoutes from './modules/components/routes';
import wechatRoutes from './modules/wechat/routes';
import previewRoutes from './modules/preview/routes';

export function createApp() {
  const app = express();

  app.use(cors({
    origin: env.corsOrigin.split(',').map((s) => s.trim()),
    credentials: true,
  }));
  app.use(express.json({ limit: '2mb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const api = express.Router();
  api.use('/auth', authRoutes);
  api.use('/tenants', authMiddleware, tenantRoutes);
  api.use('/pages', authMiddleware, pageRoutes);
  api.use('/components', authMiddleware, componentRoutes);
  api.use('/wechat/config', wechatRoutes);
  api.use('/preview', authMiddleware, previewRoutes);

  app.use('/api/v1', api);
  app.use(errorHandler);

  return app;
}
