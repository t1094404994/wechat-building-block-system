import React, { createContext, useContext, useEffect } from 'react';
import Taro from '@tarojs/taro';
import type { AppConfig, ThemeConfig } from '@repo/shared';
import { themeTokensToCssVars, createDefaultAppConfig, createDefaultThemeConfig } from '@repo/shared';
import { useAppConfig } from './useAppConfig';

interface AppContextValue {
  appConfig: AppConfig;
  themeConfig: ThemeConfig;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

const AppContext = createContext<AppContextValue>({
  appConfig: createDefaultAppConfig(),
  themeConfig: createDefaultThemeConfig(),
  loading: true,
  error: null,
  refetch: () => {},
});

export function AppConfigProvider({ children }: { children: React.ReactNode }) {
  const { appConfig, themeConfig, loading, error, refetch } = useAppConfig();

  useEffect(() => {
    if (appConfig?.window.navigationBarTitleText) {
      Taro.setNavigationBarTitle({ title: appConfig.window.navigationBarTitleText });
    }
    if (appConfig?.window.navigationBarBackgroundColor) {
      Taro.setNavigationBarColor({
        frontColor: appConfig.window.navigationBarTextStyle === 'white' ? '#ffffff' : '#000000',
        backgroundColor: appConfig.window.navigationBarBackgroundColor,
      }).catch(() => {});
    }
  }, [
    appConfig?.window.navigationBarTitleText,
    appConfig?.window.navigationBarBackgroundColor,
    appConfig?.window.navigationBarTextStyle,
  ]);

  useEffect(() => {
    if (themeConfig && typeof document !== 'undefined') {
      const vars = themeTokensToCssVars(themeConfig.tokens);
      Object.entries(vars).forEach(([key, val]) => {
        document.documentElement.style.setProperty(key, val);
      });
    }
  }, [themeConfig]);

  const value: AppContextValue = {
    appConfig: appConfig ?? createDefaultAppConfig(),
    themeConfig: themeConfig ?? createDefaultThemeConfig(),
    loading,
    error,
    refetch,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  return useContext(AppContext);
}
