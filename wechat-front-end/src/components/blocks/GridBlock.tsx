import React from 'react';
import { View } from '@tarojs/components';
import type { BlockNode, GridProps } from '@repo/shared';
import { groupChildrenByColumn } from '@repo/shared';
import './blocks.less';

interface BlockProps {
  block: BlockNode;
  renderChildren?: (children: BlockNode[]) => React.ReactNode;
}

export function GridBlock({ block, renderChildren }: BlockProps) {
  const props = block.props as GridProps;
  const columns = Math.max(1, Math.min(4, props.columns || 2));
  const buckets = groupChildrenByColumn(block.children || [], columns);

  return (
    <View
      className="block-grid"
      style={{
        ...(block.style as React.CSSProperties),
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: `${props.gap}px`,
      }}
    >
      {buckets.map((colChildren, colIndex) => (
        <View key={colIndex} className="block-grid-col">
          {renderChildren ? renderChildren(colChildren) : null}
        </View>
      ))}
    </View>
  );
}
