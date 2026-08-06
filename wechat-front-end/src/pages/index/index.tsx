import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { BlockRenderer } from '../../engine/BlockRenderer';
import { usePageConfig } from '../../engine/usePageConfig';
import { useAppContext } from '../../engine/AppConfigProvider';
import './index.less';

function Index() {
  const { appConfig, loading: appLoading } = useAppContext();
  const slug = appConfig.homePageSlug || 'home';
  const { config, loading, error } = usePageConfig(slug);

  React.useEffect(() => {
    if (config?.meta.title) {
      Taro.setNavigationBarTitle({ title: config.meta.title });
    }
  }, [config?.meta.title]);

  if (appLoading || loading) {
    return (
      <View className="page-loading">
        <Text>加载中...</Text>
      </View>
    );
  }

  if (error || !config) {
    return (
      <View className="page-error">
        <Text>{error || '首页未配置'}</Text>
      </View>
    );
  }

  return (
    <View
      className="dynamic-page"
      style={{ backgroundColor: config.meta.backgroundColor || 'var(--theme-bg, #f5f5f5)' }}
    >
      <BlockRenderer blocks={config.blocks} />
    </View>
  );
}

export default Index;
