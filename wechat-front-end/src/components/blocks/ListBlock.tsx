import React from 'react';
import { View, Image, Text } from '@tarojs/components';
import type { BlockNode, ListProps } from '@repo/shared';
import { blockStyleToCss } from '@repo/shared';
import { executeNavigationAction } from '../../engine/navigation';
import './blocks.less';

interface BlockProps {
  block: BlockNode;
}

export function ListBlock({ block }: BlockProps) {
  const props = block.props as ListProps;

  return (
    <View className="block-list" style={blockStyleToCss(block.style) as React.CSSProperties}>
      {props.items.map((item) => (
        <View
          key={item.id}
          className="block-list__item"
          onClick={() => item.action && executeNavigationAction(item.action)}
        >
          {props.showImage && item.image && (
            <Image src={item.image} className="block-list__image" mode="aspectFill" />
          )}
          <View className="block-list__content">
            <Text className="block-list__title">{item.title}</Text>
            {item.description && (
              <Text className="block-list__desc">{item.description}</Text>
            )}
          </View>
          {props.showArrow && <Text className="block-list__arrow">›</Text>}
        </View>
      ))}
    </View>
  );
}
