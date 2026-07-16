import React from 'react';
import { View } from '@tarojs/components';
import { Button } from '@nutui/nutui-react-taro';
import Taro from '@tarojs/taro';
import type { BlockNode, ButtonProps } from '@repo/shared';
import './blocks.less';

interface BlockProps {
  block: BlockNode;
}

export function ButtonBlock({ block }: BlockProps) {
  const props = block.props as ButtonProps;
  const nutType = props.type === 'default' ? 'default' : props.type;

  const handleClick = () => {
    if (props.url) {
      if (props.url.startsWith('/pages/')) {
        Taro.navigateTo({ url: props.url });
      } else {
        Taro.navigateTo({ url: `/pages/dynamic/index?slug=${props.url}` });
      }
    }
  };

  return (
    <View className="block-button" style={block.style as React.CSSProperties}>
      <Button type={nutType as 'primary' | 'default' | 'success' | 'warning'} size={props.size} block={props.block} onClick={handleClick}>
        {props.text}
      </Button>
    </View>
  );
}
