import React from 'react';
import { View } from '@tarojs/components';
import type { BlockNode, SpacerProps } from '@repo/shared';
import './blocks.less';

interface BlockProps {
  block: BlockNode;
}

export function SpacerBlock({ block }: BlockProps) {
  const props = block.props as SpacerProps;
  return (
    <View
      className="block-spacer"
      style={{ ...(block.style as React.CSSProperties), height: `${props.height}px` }}
    />
  );
}
