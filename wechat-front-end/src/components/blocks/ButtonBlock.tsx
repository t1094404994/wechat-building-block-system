import React from 'react';
import { View } from '@tarojs/components';
import { Button } from '@nutui/nutui-react-taro';
import type { BlockNode, ButtonProps } from '@repo/shared';
import { blockStyleToCss } from '@repo/shared';
import { executeNavigationAction } from '../../engine/navigation';
import './blocks.less';

interface BlockProps {
  block: BlockNode;
}

export function ButtonBlock({ block }: BlockProps) {
  const props = block.props as ButtonProps;
  const nutType = props.type === 'default' ? 'default' : props.type;

  const handleClick = () => {
    executeNavigationAction(props.action, props.url);
  };

  return (
    <View className="block-button" style={blockStyleToCss(block.style) as React.CSSProperties}>
      <Button
        type={nutType as 'primary' | 'default' | 'success' | 'warning'}
        size={props.size}
        block={props.block}
        onClick={handleClick}
      >
        {props.text}
      </Button>
    </View>
  );
}
