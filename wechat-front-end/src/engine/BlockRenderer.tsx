import React from 'react';
import { View } from '@tarojs/components';
import type { BlockNode } from '@repo/shared';
import { TextBlock } from '../components/blocks/TextBlock';
import { ImageBlock } from '../components/blocks/ImageBlock';
import { BannerBlock } from '../components/blocks/BannerBlock';
import { ButtonBlock } from '../components/blocks/ButtonBlock';
import { GridBlock } from '../components/blocks/GridBlock';
import { SpacerBlock } from '../components/blocks/SpacerBlock';
import { ContainerBlock } from '../components/blocks/ContainerBlock';
import { SwiperBlock } from '../components/blocks/SwiperBlock';
import { ListBlock } from '../components/blocks/ListBlock';

const componentMap: Record<
  string,
  React.ComponentType<{
    block: BlockNode;
    renderChildren?: (children: BlockNode[]) => React.ReactNode;
  }>
> = {
  Text: TextBlock,
  Image: ImageBlock,
  Banner: BannerBlock,
  Button: ButtonBlock,
  Grid: GridBlock,
  Spacer: SpacerBlock,
  Container: ContainerBlock,
  Swiper: SwiperBlock,
  List: ListBlock,
};

interface BlockRendererProps {
  blocks: BlockNode[];
}

function renderBlocks(blocks: BlockNode[]): React.ReactNode {
  return blocks.map((block) => {
    const Component = componentMap[block.type];
    if (!Component) {
      return (
        <View key={block.id} style={{ padding: '8px', color: '#999' }}>
          Unknown: {block.type}
        </View>
      );
    }
    return (
      <Component
        key={block.id}
        block={block}
        renderChildren={block.children ? (children) => renderBlocks(children) : undefined}
      />
    );
  });
}

export function BlockRenderer({ blocks }: BlockRendererProps) {
  return <View className="block-renderer">{renderBlocks(blocks)}</View>;
}
