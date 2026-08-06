import Taro from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import type { PageConfig } from '@repo/shared';
import { validatePageConfig } from '@repo/shared';
import {
  API_BASE_URL,
  WECHAT_APP_ID,
  getPreviewToken,
  isPreviewMode,
  getPreviewTenantId,
  getPreviewMode,
} from '../config/env';

interface PageConfigResult {
  config: PageConfig | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

function cacheKey(slug: string) {
  return `page_config_${slug}`;
}

async function fetchPageConfig(slug: string): Promise<PageConfig> {
  const preview = isPreviewMode();
  const token = getPreviewToken();
  const mode = getPreviewMode();
  const tenantId = getPreviewTenantId();

  if (preview && token) {
    const qs = new URLSearchParams({ mode });
    if (tenantId) qs.set('tenantId', tenantId);
    const res = await Taro.request({
      url: `${API_BASE_URL}/preview/pages/${slug}?${qs.toString()}`,
      header: {
        Authorization: `Bearer ${token}`,
        ...(tenantId ? { 'X-Tenant-Id': tenantId } : {}),
      },
    });
    if (res.statusCode !== 200) throw new Error('Failed to load preview config');
    return validatePageConfig((res.data as { config: unknown }).config);
  }

  const res = await Taro.request({
    url: `${API_BASE_URL}/wechat/config/pages/${slug}`,
    header: { 'X-Wechat-AppId': WECHAT_APP_ID },
  });
  if (res.statusCode !== 200) throw new Error('Failed to load page config');
  return validatePageConfig((res.data as { config: unknown }).config);
}

export function usePageConfig(slug: string): PageConfigResult {
  const [config, setConfig] = useState<PageConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!isPreviewMode()) {
        const cached = Taro.getStorageSync(cacheKey(slug));
        if (cached) {
          setConfig(validatePageConfig(cached));
        }
      }
      const data = await fetchPageConfig(slug);
      setConfig(data);
      if (!isPreviewMode()) {
        Taro.setStorageSync(cacheKey(slug), data);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  return { config, loading, error, refetch: load };
}
