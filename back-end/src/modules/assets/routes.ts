import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { env } from '../../config/env';
import { uploadAssetFile, downloadAssetFile, deleteAssetFile } from '../../lib/asset-storage';
import {
  asyncHandler,
  AuthRequest,
  AppError,
  getTenantId,
  requireRoles,
} from '../../middleware';

const router = Router();

const uploadSchema = z.object({
  filename: z.string().min(1).max(255),
  mimeType: z.string().min(1),
  data: z.string().min(1),
});

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
const MAX_SIZE = 5 * 1024 * 1024;

function paramId(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

function assetFileUrl(assetId: string): string {
  return `${env.publicBaseUrl}/api/v1/assets/${assetId}/file`;
}

/** Public file download — asset UUID acts as opaque token */
export async function serveAssetFile(req: Request, res: Response, next: NextFunction) {
  try {
    const id = paramId(req.params.id);
    const asset = await prisma.asset.findUnique({ where: { id } });
    if (!asset) throw new AppError(404, 'Asset not found');

    const file = await downloadAssetFile(asset.mongoFileId);
    if (!file) throw new AppError(404, 'File not found');

    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Length', file.size);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(asset.filename)}"`);
    file.stream.pipe(res);
  } catch (err) {
    next(err);
  }
}

router.get(
  '/',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR', 'VIEWER'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    if (!tenantId) throw new AppError(400, 'Tenant required');

    const assets = await prisma.asset.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        filename: true,
        url: true,
        mimeType: true,
        size: true,
        createdAt: true,
      },
    });
    res.json({ assets });
  })
);

router.post(
  '/',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    if (!tenantId) throw new AppError(400, 'Tenant required');

    const { filename, mimeType, data } = uploadSchema.parse(req.body);
    if (!ALLOWED_MIME.includes(mimeType)) {
      throw new AppError(400, `Unsupported mime type: ${mimeType}`);
    }

    const buffer = Buffer.from(data, 'base64');
    if (buffer.length > MAX_SIZE) {
      throw new AppError(400, 'File too large (max 5MB)');
    }

    const { fileId } = await uploadAssetFile(buffer, {
      tenantId,
      filename,
      mimeType,
      createdBy: req.user!.userId,
    });

    const asset = await prisma.asset.create({
      data: {
        tenantId,
        filename,
        mongoFileId: fileId,
        url: '', // placeholder, updated below
        mimeType,
        size: buffer.length,
        createdBy: req.user!.userId,
      },
    });

    const updated = await prisma.asset.update({
      where: { id: asset.id },
      data: { url: assetFileUrl(asset.id) },
    });

    res.status(201).json({ asset: updated });
  })
);

router.delete(
  '/:id',
  requireRoles('SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR'),
  asyncHandler(async (req: AuthRequest, res) => {
    const tenantId = getTenantId(req);
    if (!tenantId) throw new AppError(400, 'Tenant required');

    const asset = await prisma.asset.findFirst({
      where: { id: paramId(req.params.id), tenantId },
    });
    if (!asset) throw new AppError(404, 'Asset not found');

    await deleteAssetFile(asset.mongoFileId);
    await prisma.asset.delete({ where: { id: asset.id } });
    res.status(204).send();
  })
);

export default router;
