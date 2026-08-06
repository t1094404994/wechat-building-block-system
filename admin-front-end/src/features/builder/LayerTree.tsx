import {
  Box,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useState } from 'react';
import type { BlockNode } from '@repo/shared';
import { getComponentDefinition } from '@repo/shared';

interface LayerTreeProps {
  blocks: BlockNode[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function LayerNode({
  block,
  selectedId,
  onSelect,
  depth,
}: {
  block: BlockNode;
  selectedId: string | null;
  onSelect: (id: string) => void;
  depth: number;
}) {
  const def = getComponentDefinition(block.type);
  const hasChildren = Boolean(block.children?.length);
  const [open, setOpen] = useState(true);
  const selected = selectedId === block.id;

  return (
    <>
      <ListItemButton
        selected={selected}
        sx={{ pl: 1 + depth * 2, py: 0.5 }}
        onClick={() => onSelect(block.id)}
      >
        {hasChildren ? (
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(!open);
            }}
            sx={{ mr: 0.5, p: 0.25 }}
          >
            {open ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
          </IconButton>
        ) : (
          <Box sx={{ width: 28 }} />
        )}
        <ListItemText
          primary={def?.label || block.type}
          secondary={block.id.slice(0, 8)}
          primaryTypographyProps={{ variant: 'body2' }}
          secondaryTypographyProps={{ variant: 'caption' }}
        />
      </ListItemButton>
      {open &&
        block.children?.map((child) => (
          <LayerNode
            key={child.id}
            block={child}
            selectedId={selectedId}
            onSelect={onSelect}
            depth={depth + 1}
          />
        ))}
    </>
  );
}

export function LayerTree({ blocks, selectedId, onSelect }: LayerTreeProps) {
  return (
    <Paper sx={{ height: '100%', overflow: 'auto' }}>
      <Box sx={{ p: 1.5, borderBottom: '1px solid #eee' }}>
        <Typography variant="subtitle2">图层</Typography>
      </Box>
      {blocks.length === 0 ? (
        <Typography variant="caption" color="text.secondary" sx={{ p: 2, display: 'block' }}>
          暂无组件
        </Typography>
      ) : (
        <List dense disablePadding>
          {blocks.map((block) => (
            <LayerNode
              key={block.id}
              block={block}
              selectedId={selectedId}
              onSelect={onSelect}
              depth={0}
            />
          ))}
        </List>
      )}
    </Paper>
  );
}
