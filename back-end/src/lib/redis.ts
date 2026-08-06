import Redis from 'ioredis';
import { env } from '../config/env';

let redis: Redis | null = null;

export function getRedis(): Redis {
  if (!redis) {
    redis = new Redis(env.redisUrl, {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });
  }
  return redis;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const client = getRedis();
    if (client.status !== 'ready') await client.connect();
    const data = await client.get(key);
    return data ? (JSON.parse(data) as T) : null;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSeconds = 300): Promise<void> {
  try {
    const client = getRedis();
    if (client.status !== 'ready') await client.connect();
    await client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {
    // cache is optional
  }
}

export async function cacheDel(pattern: string): Promise<void> {
  try {
    const client = getRedis();
    if (client.status !== 'ready') await client.connect();
    const keys = await client.keys(pattern);
    if (keys.length) await client.del(...keys);
  } catch {
    // cache is optional
  }
}

export function pageCacheKey(appId: string, slug: string) {
  return `page:${appId}:${slug}`;
}

export function appConfigCacheKey(appId: string) {
  return `app:${appId}`;
}
