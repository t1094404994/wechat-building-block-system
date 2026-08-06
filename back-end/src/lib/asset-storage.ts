import { GridFSBucket, ObjectId } from 'mongodb';
import { Readable } from 'stream';
import { getMongoDb } from './mongo';

const BUCKET_NAME = 'assets';

export interface AssetFileMetadata {
  tenantId: string;
  filename: string;
  mimeType: string;
  createdBy?: string;
}

export interface AssetFileInfo {
  stream: Readable;
  mimeType: string;
  filename: string;
  size: number;
}

function getBucket() {
  return getMongoDb().then((db) => new GridFSBucket(db, { bucketName: BUCKET_NAME }));
}

export async function uploadAssetFile(
  buffer: Buffer,
  metadata: AssetFileMetadata
): Promise<{ fileId: string }> {
  const bucket = await getBucket();

  return new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(metadata.filename, {
      contentType: metadata.mimeType,
      metadata: {
        tenantId: metadata.tenantId,
        mimeType: metadata.mimeType,
        createdBy: metadata.createdBy ?? null,
      },
    });

    uploadStream.on('finish', () => {
      resolve({ fileId: uploadStream.id.toHexString() });
    });
    uploadStream.on('error', reject);
    uploadStream.end(buffer);
  });
}

export async function downloadAssetFile(fileId: string): Promise<AssetFileInfo | null> {
  if (!ObjectId.isValid(fileId)) return null;

  const bucket = await getBucket();
  const id = new ObjectId(fileId);
  const files = await bucket.find({ _id: id }).toArray();
  if (!files.length) return null;

  const file = files[0];
  const stream = bucket.openDownloadStream(id);
  const meta = file.metadata as { mimeType?: string } | undefined;

  return {
    stream,
    mimeType: file.contentType || meta?.mimeType || 'application/octet-stream',
    filename: file.filename,
    size: file.length,
  };
}

export async function deleteAssetFile(fileId: string): Promise<void> {
  if (!ObjectId.isValid(fileId)) return;

  const bucket = await getBucket();
  await bucket.delete(new ObjectId(fileId));
}
