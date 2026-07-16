import React from 'react';
import { View, Image } from '@tarojs/components';
import type { BlockNode, ImageProps } from '@repo/shared';
import './blocks.less';

interface BlockProps {
  block: BlockNode;
}

export function ImageBlock({ block }: BlockProps) {
  const props = block.props as ImageProps;
  return (
    <View className="block-image" style={block.style as React.CSSProperties}>
      <Image
        src={props.src}
        mode={props.mode}
        style={{ width: '100%', height: `${props.height}px` }}
      />
    </View>
  );
}
