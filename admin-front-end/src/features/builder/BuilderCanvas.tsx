import { useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Box, Paper, Typography } from '@mui/material';
import type { BlockNode, GridProps } from '@repo/shared';
import { getComponentDefinition, groupChildrenByColumn } from '@repo/shared';
import { BlockPreview } from './BlockPreview';

interface SortableBlockItemProps {
  block: BlockNode;
  selectedId: string | null;
  onSelect: (id: string) => void;
  depth: number;
}

function SortableBlockItem({ block, selectedId, onSelect, depth }: SortableBlockItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
    data: { blockId: block.id, type: block.type },
  });

  const def = getComponentDefinition(block.type);
  const isContainer = Boolean(def?.allowChildren);
  const isGrid = block.type === 'Grid';
  const selected = selectedId === block.id;

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `container-${block.id}`,
    data: { containerId: block.id, acceptsChildren: isContainer && !isGrid },
    disabled: !isContainer || isGrid,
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
        ml: depth > 0 ? 0.5 : 0,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(block.id);
      }}
      {...attributes}
      {...listeners}
    >
      <Box
        sx={{
          px: 1,
          py: 0.5,
          bgcolor: selected ? 'rgba(22,119,255,0.08)' : 'rgba(0,0,0,0.03)',
          borderBottom: '1px solid #eee',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Typography variant="caption" fontWeight={600}>
          {def?.label || block.type}
        </Typography>
      </Box>

      {!isContainer && <BlockPreview block={block} />}

      {isGrid && (
        <GridColumnDropZones
          block={block}
          selectedId={selectedId}
          onSelect={onSelect}
          depth={depth}
        />
      )}

      {isContainer && !isGrid && (
        <Box
          ref={setDropRef}
          sx={{
            minHeight: 56,
            m: 1,
            p: block.children?.length ? 0.5 : 2,
            border: isOver ? '2px solid #1677ff' : '1px dashed #ccc',
            borderRadius: 1,
            bgcolor: isOver ? 'rgba(22,119,255,0.05)' : 'rgba(0,0,0,0.02)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {block.children?.length ? (
            block.children.map((child) => (
              <SortableBlockItem
                key={child.id}
                block={child}
                selectedId={selectedId}
                onSelect={onSelect}
                depth={depth + 1}
              />
            ))
          ) : (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center' }}>
              拖入组件到容器
            </Typography>
          )}
        </Box>
      )}
    </Paper>
  );
}

function GridColumnDropZones({
  block,
  selectedId,
  onSelect,
  depth,
}: SortableBlockItemProps) {
  const props = block.props as GridProps;
  const columns = Math.max(1, Math.min(4, props.columns || 2));
  const buckets = groupChildrenByColumn(block.children || [], columns);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: `${props.gap ?? 8}px`,
        p: 1,
        minHeight: 88,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {buckets.map((colChildren, colIndex) => (
        <GridColumn
          key={colIndex}
          parentId={block.id}
          columnIndex={colIndex}
          columns={columns}
          children={colChildren}
          selectedId={selectedId}
          onSelect={onSelect}
          depth={depth}
        />
      ))}
    </Box>
  );
}

function GridColumn({
  parentId,
  columnIndex,
  columns,
  children: colChildren,
  selectedId,
  onSelect,
  depth,
}: {
  parentId: string;
  columnIndex: number;
  columns: number;
  children: BlockNode[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  depth: number;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `grid-col-${parentId}-${columnIndex}`,
    data: { containerId: parentId, columnIndex, acceptsChildren: true },
  });

  return (
    <Box
      ref={setNodeRef}
      sx={{
        minHeight: 72,
        p: 0.5,
        borderRadius: 1,
        border: isOver ? '2px solid #1677ff' : '1px dashed #bbb',
        borderRight:
          columnIndex < columns - 1
            ? isOver
              ? '2px solid #1677ff'
              : '1px dashed #1677ff'
            : undefined,
        bgcolor: isOver ? 'rgba(22,119,255,0.08)' : 'rgba(0,0,0,0.02)',
        transition: 'background-color 0.15s, border-color 0.15s',
      }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: 'block', textAlign: 'center', mb: 0.5, fontSize: 10 }}
      >
        第 {columnIndex + 1} 列
      </Typography>
      {colChildren.length > 0 ? (
        colChildren.map((child) => (
          <SortableBlockItem
            key={child.id}
            block={child}
            selectedId={selectedId}
            onSelect={onSelect}
            depth={depth + 1}
          />
        ))
      ) : (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', textAlign: 'center', py: 2, fontSize: 11 }}
        >
          拖入此列
        </Typography>
      )}
    </Box>
  );
}

interface BuilderCanvasProps {
  blocks: BlockNode[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function BuilderCanvas({ blocks, selectedId, onSelect }: BuilderCanvasProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: 'root-canvas',
    data: { containerId: undefined, acceptsChildren: true },
  });

  return (
    <Box
      ref={setNodeRef}
      sx={{
        minHeight: 480,
        bgcolor: isOver ? 'rgba(22,119,255,0.03)' : '#f5f5f5',
        p: 2,
        borderRadius: 1,
        border: isOver ? '2px dashed #1677ff' : '1px dashed #ccc',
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
            selectedId={selectedId}
            onSelect={onSelect}
            depth={0}
          />
        ))
      )}
    </Box>
  );
}
