import React from 'react';
import { View } from '@tarojs/components';
import type { BlockNode, GridProps } from '@repo/shared';
import './blocks.less';

interface BlockProps {
  block: BlockNode;
  renderChildren?: (children: BlockNode[]) => React.ReactNode;
}

export function GridBlock({ block, renderChildren }: BlockProps) {
  const props = block.props as GridProps;
  const children = block.children || [];

  return (
    <View
      className="block-grid"
      style={{
        ...(block.style as React.CSSProperties),
        display: 'grid',
        gridTemplateColumns: `repeat(${props.columns}, 1fr)`,
        gap: `${props.gap}px`,
      }}
    >
      {renderChildren ? renderChildren(children) : null}
    </View>
  );
}
