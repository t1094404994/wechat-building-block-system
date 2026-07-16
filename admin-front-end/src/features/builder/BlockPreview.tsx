import React from 'react';
import { Box, Typography } from '@mui/material';
import type { BlockNode } from '@repo/shared';
import type { BannerProps, ButtonProps, GridProps, ImageProps, SpacerProps, TextProps } from '@repo/shared';

interface PreviewBlockProps {
  block: BlockNode;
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
      }}
    >
      {props.content}
    </Typography>
  );
}

function ImagePreview({ block }: PreviewBlockProps) {
  const props = block.props as ImageProps;
  return (
    <Box component="img" src={props.src} alt={props.alt} sx={{ width: '100%', height: props.height, objectFit: 'cover' }} />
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
      }}
    >
      <Typography variant="h6" fontWeight="bold">
        {props.title}
      </Typography>
      <Typography variant="body2">{props.subtitle}</Typography>
    </Box>
  );
}

function ButtonPreview({ block }: PreviewBlockProps) {
  const props = block.props as ButtonProps;
  return (
    <Box sx={{ px: 2, py: 1 }}>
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
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${props.columns}, 1fr)`,
        gap: `${props.gap}px`,
        p: 1,
        minHeight: 60,
        border: '1px dashed #ccc',
      }}
    >
      {(block.children || []).map((child) => (
        <BlockPreview key={child.id} block={child} />
      ))}
      {!block.children?.length && (
        <Typography variant="caption" color="text.secondary" sx={{ gridColumn: '1 / -1', textAlign: 'center', py: 2 }}>
          拖入组件到栅格
        </Typography>
      )}
    </Box>
  );
}

function SpacerPreview({ block }: PreviewBlockProps) {
  const props = block.props as SpacerProps;
  return <Box sx={{ height: props.height, bgcolor: '#fafafa' }} />;
}

const previewMap: Record<string, React.FC<PreviewBlockProps>> = {
  Text: TextPreview,
  Image: ImagePreview,
  Banner: BannerPreview,
  Button: ButtonPreview,
  Grid: GridPreview,
  Spacer: SpacerPreview,
};

export function BlockPreview({ block }: PreviewBlockProps) {
  const Component = previewMap[block.type];
  if (!Component) return <Typography variant="caption">Unknown: {block.type}</Typography>;
  return <Component block={block} />;
}
