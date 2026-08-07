import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { BlockRenderer } from '../../engine/BlockRenderer';
import { usePageConfig } from '../../engine/usePageConfig';
import { useAppContext } from '../../engine/AppConfigProvider';
import { CustomTabBar } from '../../components/CustomTabBar';
import { PageTransition } from '../../components/PageTransition';
import './index.less';

function DynamicPage() {
  const router = useRouter();
  const { appConfig } = useAppContext();
  const slug = router.params.slug || appConfig.homePageSlug || 'home';
  const { config, loading, error } = usePageConfig(slug);
  const tabEnabled = appConfig.tabBar.enabled && appConfig.tabBar.list.length > 0;

  React.useEffect(() => {
    if (config?.meta.title) {
      Taro.setNavigationBarTitle({ title: config.meta.title });
    }
  }, [config?.meta.title]);

  if (loading) {
    return (
      <View className="page-loading">
        <Text>加载中...</Text>
      </View>
    );
  }

  if (error || !config) {
    return (
      <View className="page-error">
        <Text>{error || '页面不存在'}</Text>
      </View>
    );
  }

  return (
    <View
      className={`dynamic-page${tabEnabled ? ' dynamic-page--with-tabbar' : ''}`}
      style={{ backgroundColor: config.meta.backgroundColor || '#f5f5f5' }}
    >
      <PageTransition>
        <BlockRenderer blocks={config.blocks} />
      </PageTransition>
      <CustomTabBar
        tabBar={appConfig.tabBar}
        currentSlug={slug}
        homePageSlug={appConfig.homePageSlug}
      />
    </View>
  );
}

export default DynamicPage;
