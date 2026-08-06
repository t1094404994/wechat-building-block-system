import React from 'react';
import { Box, Typography } from '@mui/material';
import type { BlockNode } from '@repo/shared';
import type {
  BannerProps,
  ButtonProps,
  ContainerProps,
  GridProps,
  ImageProps,
  ListProps,
  SpacerProps,
  SwiperProps,
  TextProps,
} from '@repo/shared';
import { blockStyleToCss } from '@repo/shared';

interface PreviewBlockProps {
  block: BlockNode;
}

function mergeStyle(block: BlockNode): React.CSSProperties {
  return blockStyleToCss(block.style) as React.CSSProperties;
}

function TextPreview({ block }: PreviewBlockProps) {
  const props = block.props as TextProps;
  return (
    <Typography
      sx={{
        fontSize: props.fontSize,
        color: props.color,
        textAlign: props.align,
        fontWeight: props.bold ? 'bold' : 'normal',
        px: 2,
        py: 1.5,
        ...mergeStyle(block),
      }}
    >
      {props.content}
    </Typography>
  );
}

function ImagePreview({ block }: PreviewBlockProps) {
  const props = block.props as ImageProps;
  return (
    <Box
      component="img"
      src={props.src}
      alt={props.alt}
      sx={{ width: '100%', height: props.height, objectFit: 'cover', ...mergeStyle(block) }}
    />
  );
}

function BannerPreview({ block }: PreviewBlockProps) {
  const props = block.props as BannerProps;
  return (
    <Box
      sx={{
        bgcolor: props.backgroundColor,
        color: props.textColor,
        height: props.height,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        ...mergeStyle(block),
      }}
    >
      <Typography variant="h6" fontWeight="bold">{props.title}</Typography>
      <Typography variant="body2">{props.subtitle}</Typography>
    </Box>
  );
}

function ButtonPreview({ block }: PreviewBlockProps) {
  const props = block.props as ButtonProps;
  return (
    <Box sx={{ px: 2, py: 1, ...mergeStyle(block) }}>
      <Box
        component="span"
        sx={{
          display: props.block ? 'block' : 'inline-block',
          px: 2,
          py: 1,
          bgcolor: props.type === 'primary' ? '#1677ff' : '#f0f0f0',
          color: props.type === 'primary' ? '#fff' : '#333',
          borderRadius: 1,
          textAlign: 'center',
        }}
      >
        {props.text}
      </Box>
    </Box>
  );
}

function GridPreview({ block }: PreviewBlockProps) {
  const props = block.props as GridProps;
  const columns = Math.max(1, Math.min(4, props.columns || 2));
  const buckets = Array.from({ length: columns }, () => [] as typeof block.children);
  (block.children || []).forEach((child, index) => {
    const col =
      typeof child.column === 'number' && child.column >= 0
        ? Math.min(child.column, columns - 1)
        : index % columns;
    buckets[col]!.push(child);
  });

  return (
    <Box sx={{ ...mergeStyle(block) }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gap: `${props.gap}px`,
          p: 1,
          minHeight: 60,
          border: '1px dashed #ccc',
        }}
      >
        {buckets.map((colChildren, colIndex) => (
          <Box
            key={colIndex}
            sx={{
              borderRight: colIndex < columns - 1 ? '1px dashed #bbb' : undefined,
              minHeight: 40,
              px: 0.5,
            }}
          >
            {(colChildren || []).map((child) => (
              <BlockPreview key={child.id} block={child} />
            ))}
            {!colChildren?.length && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', py: 1 }}>
                列 {colIndex + 1}
              </Typography>
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function ContainerPreview({ block }: PreviewBlockProps) {
  const props = block.props as ContainerProps;
  return (
    <Box
      sx={{
        p: `${props.padding}px`,
        bgcolor: props.backgroundColor === 'transparent' ? undefined : props.backgroundColor,
        borderRadius: `${props.borderRadius}px`,
        minHeight: 48,
        border: '1px dashed #ddd',
        ...mergeStyle(block),
      }}
    >
      {(block.children || []).map((child) => (
        <BlockPreview key={child.id} block={child} />
      ))}
      {!block.children?.length && (
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center', display: 'block', py: 2 }}>
          拖入组件到容器
        </Typography>
      )}
    </Box>
  );
}

function SpacerPreview({ block }: PreviewBlockProps) {
  const props = block.props as SpacerProps;
  return <Box sx={{ height: props.height, bgcolor: '#fafafa', ...mergeStyle(block) }} />;
}

function SwiperPreview({ block }: PreviewBlockProps) {
  const props = block.props as SwiperProps;
  const slide = props.slides[0];
  return (
    <Box sx={{ ...mergeStyle(block) }}>
      {slide ? (
        <Box
          component="img"
          src={slide.image}
          alt={slide.title || ''}
          sx={{ width: '100%', height: props.height, objectFit: 'cover' }}
        />
      ) : (
        <Box sx={{ height: props.height, bgcolor: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography variant="caption">轮播 ({props.slides.length} 项)</Typography>
        </Box>
      )}
    </Box>
  );
}

function ListPreview({ block }: PreviewBlockProps) {
  const props = block.props as ListProps;
  return (
    <Box sx={{ ...mergeStyle(block) }}>
      {props.items.map((item) => (
        <Box
          key={item.id}
          sx={{
            display: 'flex',
            alignItems: 'center',
            px: 2,
            py: 1.5,
            borderBottom: '1px solid #eee',
          }}
        >
          {props.showImage && item.image && (
            <Box component="img" src={item.image} sx={{ width: 40, height: 40, mr: 1.5, borderRadius: 1 }} />
          )}
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2">{item.title}</Typography>
            {item.description && (
              <Typography variant="caption" color="text.secondary">{item.description}</Typography>
            )}
          </Box>
          {props.showArrow && <Typography variant="caption" color="text.secondary">›</Typography>}
        </Box>
      ))}
    </Box>
  );
}

const previewMap: Record<string, React.FC<PreviewBlockProps>> = {
  Text: TextPreview,
  Image: ImagePreview,
  Banner: BannerPreview,
  Button: ButtonPreview,
  Grid: GridPreview,
  Container: ContainerPreview,
  Spacer: SpacerPreview,
  Swiper: SwiperPreview,
  List: ListPreview,
};

export function BlockPreview({ block }: PreviewBlockProps) {
  const Component = previewMap[block.type];
  if (!Component) return <Typography variant="caption">Unknown: {block.type}</Typography>;
  return <Component block={block} />;
}
