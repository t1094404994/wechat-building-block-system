import React from 'react';
import { View, Text } from '@tarojs/components';
import type { BlockNode, BannerProps } from '@repo/shared';
import './blocks.less';

interface BlockProps {
  block: BlockNode;
}

export function BannerBlock({ block }: BlockProps) {
  const props = block.props as BannerProps;
  return (
    <View
      className="block-banner"
      style={{
        ...(block.style as React.CSSProperties),
        backgroundColor: props.backgroundColor,
        height: `${props.height}px`,
      }}
    >
      <Text className="block-banner__title" style={{ color: props.textColor }}>
        {props.title}
      </Text>
      <Text className="block-banner__subtitle" style={{ color: props.textColor }}>
        {props.subtitle}
      </Text>
    </View>
  );
}
