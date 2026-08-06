import React from 'react';
import { Box, List, ListItemButton, ListItemIcon, ListItemText, Paper, Typography } from '@mui/material';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import ImageIcon from '@mui/icons-material/Image';
import ViewCarouselIcon from '@mui/icons-material/ViewCarousel';
import SmartButtonIcon from '@mui/icons-material/SmartButton';
import GridViewIcon from '@mui/icons-material/GridView';
import HeightIcon from '@mui/icons-material/Height';
import CropSquareIcon from '@mui/icons-material/CropSquare';
import SwipeIcon from '@mui/icons-material/Swipe';
import ListIcon from '@mui/icons-material/List';
import { useDraggable } from '@dnd-kit/core';
import type { ComponentDefinition, ComponentType } from '@repo/shared';
import { componentRegistry } from '@repo/shared';

const iconMap: Record<string, React.ReactNode> = {
  TextFields: <TextFieldsIcon />,
  Image: <ImageIcon />,
  ViewCarousel: <ViewCarouselIcon />,
  SmartButton: <SmartButtonIcon />,
  GridView: <GridViewIcon />,
  Height: <HeightIcon />,
  CropSquare: <CropSquareIcon />,
  Swipe: <SwipeIcon />,
  List: <ListIcon />,
};

function DraggableComponentItem({ def }: { def: ComponentDefinition }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${def.type}`,
    data: { type: def.type, fromPalette: true },
  });

  return (
    <ListItemButton
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      sx={{ opacity: isDragging ? 0.5 : 1, cursor: 'grab' }}
    >
      <ListItemIcon>{iconMap[def.icon] || <TextFieldsIcon />}</ListItemIcon>
      <ListItemText primary={def.label} secondary={def.category} />
    </ListItemButton>
  );
}

interface ComponentPaletteProps {
  onAdd: (type: ComponentType) => void;
}

export function ComponentPalette({ onAdd }: ComponentPaletteProps) {
  const categories = ['basic', 'layout', 'media', 'business'] as const;
  const categoryLabels: Record<string, string> = {
    basic: '基础',
    layout: '布局',
    media: '媒体',
    business: '业务',
  };

  return (
    <Paper sx={{ height: '100%', overflow: 'auto' }}>
      <Box sx={{ p: 2, borderBottom: '1px solid #eee' }}>
        <Typography variant="subtitle1">组件库</Typography>
        <Typography variant="caption" color="text.secondary">
          拖拽或点击添加
        </Typography>
      </Box>
      {categories.map((cat) => {
        const items = componentRegistry.filter((c) => c.category === cat);
        if (!items.length) return null;
        return (
          <Box key={cat}>
            <Typography variant="caption" color="text.secondary" sx={{ px: 2, pt: 1, display: 'block' }}>
              {categoryLabels[cat]}
            </Typography>
            <List dense>
              {items.map((def) => (
                <Box key={def.type} onClick={() => onAdd(def.type)}>
                  <DraggableComponentItem def={def} />
                </Box>
              ))}
            </List>
          </Box>
        );
      })}
    </Paper>
  );
}
