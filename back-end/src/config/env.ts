import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(__dirname, '../../.env') });
config({ path: resolve(__dirname, '../.env') });

export const env = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL!,
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  encryptionKey: process.env.ENCRYPTION_KEY || '',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:10086',
  publicBaseUrl: process.env.PUBLIC_BASE_URL || 'http://localhost:3000',
  mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/wbs',
  mongoDbName: process.env.MONGODB_DB || 'wbs',
};

function assertEnv() {
  const required = ['databaseUrl', 'jwtSecret', 'mongoUrl'] as const;
  for (const key of required) {
    if (!env[key]) {
      throw new Error(`Missing required env: ${key}`);
    }
  }
}

assertEnv();
