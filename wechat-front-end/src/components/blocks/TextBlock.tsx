import React from 'react';
import { View, Text } from '@tarojs/components';
import type { BlockNode, TextProps } from '@repo/shared';
import { blockStyleToCss } from '@repo/shared';
import './blocks.less';

interface BlockProps {
  block: BlockNode;
  renderChildren?: (children: BlockNode[]) => React.ReactNode;
}

export function TextBlock({ block }: BlockProps) {
  const props = block.props as TextProps;
  return (
    <View className="block-text" style={blockStyleToCss(block.style) as React.CSSProperties}>
      <Text
        style={{
          fontSize: `${props.fontSize}px`,
          color: props.color,
          textAlign: props.align,
          fontWeight: props.bold ? 'bold' : 'normal',
        }}
      >
        {props.content}
      </Text>
    </View>
  );
}
