import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Box, Paper } from '@mui/material';
import type { BlockNode } from '@repo/shared';
import { BlockPreview } from './BlockPreview';

interface SortableBlockItemProps {
  block: BlockNode;
  selected: boolean;
  onSelect: (id: string) => void;
}

export function SortableBlockItem({ block, selected, onSelect }: SortableBlockItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Paper
      ref={setNodeRef}
      style={style}
      elevation={selected ? 4 : 1}
      sx={{
        mb: 1,
        cursor: 'grab',
        border: selected ? '2px solid #1677ff' : '2px solid transparent',
        overflow: 'hidden',
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(block.id);
      }}
      {...attributes}
      {...listeners}
    >
      <BlockPreview block={block} />
    </Paper>
  );
}

interface CanvasProps {
  blocks: BlockNode[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function BuilderCanvas({ blocks, selectedId, onSelect }: CanvasProps) {
  return (
    <Box
      sx={{
        minHeight: 480,
        bgcolor: '#f5f5f5',
        p: 2,
        borderRadius: 1,
        border: '1px dashed #ccc',
      }}
      onClick={() => onSelect(null)}
    >
      {blocks.length === 0 ? (
        <Box sx={{ textAlign: 'center', color: 'text.secondary', py: 8 }}>
          从左侧拖入组件，或点击组件添加
        </Box>
      ) : (
        blocks.map((block) => (
          <SortableBlockItem
            key={block.id}
            block={block}
            selected={selectedId === block.id}
            onSelect={onSelect}
          />
        ))
      )}
    </Box>
  );
}
