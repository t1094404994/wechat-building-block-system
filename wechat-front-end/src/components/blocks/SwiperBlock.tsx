import React from 'react';
import { View, Image, Swiper, SwiperItem } from '@tarojs/components';
import type { BlockNode, SwiperProps } from '@repo/shared';
import { blockStyleToCss } from '@repo/shared';
import { executeNavigationAction } from '../../engine/navigation';
import './blocks.less';

interface BlockProps {
  block: BlockNode;
}

export function SwiperBlock({ block }: BlockProps) {
  const props = block.props as SwiperProps;

  return (
    <View className="block-swiper" style={blockStyleToCss(block.style) as React.CSSProperties}>
      <Swiper
        autoplay={props.autoplay}
        interval={props.interval}
        circular
        indicatorDots
        style={{ height: `${props.height}px` }}
      >
        {props.slides.map((slide) => (
          <SwiperItem key={slide.id}>
            <View
              onClick={() => slide.action && executeNavigationAction(slide.action)}
            >
              <Image
                src={slide.image}
                mode="aspectFill"
                style={{ width: '100%', height: `${props.height}px` }}
              />
            </View>
          </SwiperItem>
        ))}
      </Swiper>
    </View>
  );
}
