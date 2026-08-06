import React from 'react';
import { View } from '@tarojs/components';
import type { BlockNode, ContainerProps } from '@repo/shared';
import { blockStyleToCss } from '@repo/shared';
import './blocks.less';

interface BlockProps {
  block: BlockNode;
  renderChildren?: (children: BlockNode[]) => React.ReactNode;
}

export function ContainerBlock({ block, renderChildren }: BlockProps) {
  const props = block.props as ContainerProps;
  const style = {
    padding: `${props.padding}px`,
    backgroundColor: props.backgroundColor === 'transparent' ? undefined : props.backgroundColor,
    borderRadius: `${props.borderRadius}px`,
    ...blockStyleToCss(block.style),
  };

  return (
    <View className="block-container" style={style as React.CSSProperties}>
      {block.children && renderChildren ? renderChildren(block.children) : null}
    </View>
  );
}
