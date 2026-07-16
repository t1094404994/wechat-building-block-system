import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { BlockRenderer } from '../../engine/BlockRenderer';
import { usePageConfig } from '../../engine/usePageConfig';
import './index.less';

function DynamicPage() {
  const router = useRouter();
  const slug = router.params.slug || 'home';
  const { config, loading, error } = usePageConfig(slug);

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
      className="dynamic-page"
      style={{ backgroundColor: config.meta.backgroundColor || '#f5f5f5' }}
    >
      <BlockRenderer blocks={config.blocks} />
    </View>
  );
}

export default DynamicPage;
