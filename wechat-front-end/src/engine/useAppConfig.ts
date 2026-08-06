import Taro from '@tarojs/taro';
import { useState, useEffect, useCallback } from 'react';
import type { AppConfig, ThemeConfig } from '@repo/shared';
import { validateAppConfig, validateThemeConfig, createDefaultAppConfig, createDefaultThemeConfig } from '@repo/shared';
import {
  API_BASE_URL,
  WECHAT_APP_ID,
  getPreviewToken,
  isPreviewMode,
  getPreviewTenantId,
  getPreviewMode,
} from '../config/env';

interface AppConfigResult {
  appConfig: AppConfig | null;
  themeConfig: ThemeConfig | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

const CACHE_KEY = 'app_config_bundle';

async function fetchAppBundle(): Promise<{ appConfig: AppConfig; themeConfig: ThemeConfig }> {
  const preview = isPreviewMode();
  const token = getPreviewToken();
  const mode = getPreviewMode();
  const tenantId = getPreviewTenantId();

  if (preview && token) {
    const qs = new URLSearchParams({ mode });
    if (tenantId) qs.set('tenantId', tenantId);
    const res = await Taro.request({
      url: `${API_BASE_URL}/preview/app?${qs.toString()}`,
      header: {
        Authorization: `Bearer ${token}`,
        ...(tenantId ? { 'X-Tenant-Id': tenantId } : {}),
      },
    });
    if (res.statusCode !== 200) throw new Error('Failed to load preview app config');
    const data = res.data as { appConfig: unknown; themeConfig: unknown };
    return {
      appConfig: validateAppConfig(data.appConfig ?? createDefaultAppConfig()),
      themeConfig: validateThemeConfig(data.themeConfig ?? createDefaultThemeConfig()),
    };
  }

  const res = await Taro.request({
    url: `${API_BASE_URL}/wechat/config/app`,
    header: { 'X-Wechat-AppId': WECHAT_APP_ID },
  });
  if (res.statusCode !== 200) throw new Error('Failed to load app config');
  const data = res.data as { appConfig: unknown; themeConfig: unknown };
  return {
    appConfig: validateAppConfig(data.appConfig ?? createDefaultAppConfig()),
    themeConfig: validateThemeConfig(data.themeConfig ?? createDefaultThemeConfig()),
  };
}

export function useAppConfig(): AppConfigResult {
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);
  const [themeConfig, setThemeConfig] = useState<ThemeConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!isPreviewMode() && !getPreviewToken()) {
        const cached = Taro.getStorageSync(CACHE_KEY);
        if (cached?.appConfig) {
          setAppConfig(validateAppConfig(cached.appConfig));
          setThemeConfig(validateThemeConfig(cached.themeConfig ?? createDefaultThemeConfig()));
        }
      }
      const data = await fetchAppBundle();
      setAppConfig(data.appConfig);
      setThemeConfig(data.themeConfig);
      if (!isPreviewMode()) {
        Taro.setStorageSync(CACHE_KEY, data);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed');
      setAppConfig((prev) => prev ?? createDefaultAppConfig());
      setThemeConfig((prev) => prev ?? createDefaultThemeConfig());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { appConfig, themeConfig, loading, error, refetch: load };
}
