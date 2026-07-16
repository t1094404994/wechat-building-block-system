import { useCallback, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Grid,
  Snackbar,
  Alert,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import type { BlockNode, PageConfig, ComponentType } from '@repo/shared';
import { createBlockFromType, validatePageConfig } from '@repo/shared';
import { api } from '../../lib/api';
import { ComponentPalette } from './ComponentPalette';
import { BuilderCanvas } from './BuilderCanvas';
import { PropertyPanel } from './PropertyPanel';
import { BlockPreview } from './BlockPreview';
import { PreviewPanel } from '../preview/PreviewPanel';
import {
  updateBlockInTree,
  removeBlockFromTree,
  updatePageConfigBlocks,
} from './utils/tree';

export function PageBuilderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [config, setConfig] = useState<PageConfig | null>(null);
  const [previewMode, setPreviewMode] = useState<'draft' | 'published'>('draft');
  const [snack, setSnack] = useState<{ msg: string; severity: 'success' | 'error' } | null>(null);
  const [metaOpen, setMetaOpen] = useState(false);

  const token = localStorage.getItem('token') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['page', id],
    queryFn: async () => {
      const res = await api.getPage(id!);
      setConfig(res.page.config);
      return res.page;
    },
    enabled: Boolean(id),
  });

  const saveMutation = useMutation({
    mutationFn: (cfg: PageConfig) => api.updatePage(id!, { config: cfg }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['page', id] });
      setSnack({ msg: '保存成功', severity: 'success' });
    },
    onError: (e: Error) => setSnack({ msg: e.message, severity: 'error' }),
  });

  const publishMutation = useMutation({
    mutationFn: () => api.publishPage(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['page', id] });
      setSnack({ msg: '发布成功', severity: 'success' });
    },
    onError: (e: Error) => setSnack({ msg: e.message, severity: 'error' }),
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const selectedBlock = useMemo(() => {
    if (!config || !selectedId) return null;
    const find = (blocks: BlockNode[]): BlockNode | null => {
      for (const b of blocks) {
        if (b.id === selectedId) return b;
        if (b.children) {
          const f = find(b.children);
          if (f) return f;
        }
      }
      return null;
    };
    return find(config.blocks);
  }, [config, selectedId]);

  const handleAddBlock = useCallback(
    (type: ComponentType) => {
      if (!config) return;
      const block = createBlockFromType(type, uuidv4());
      setConfig(updatePageConfigBlocks(config, [...config.blocks, block]));
      setSelectedId(block.id);
    },
    [config]
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!config || !over) return;

    const activeData = active.data.current;
    if (activeData?.fromPalette) {
      const type = activeData.type as ComponentType;
      const block = createBlockFromType(type, uuidv4());
      const overIndex = config.blocks.findIndex((b) => b.id === over.id);
      const blocks =
        overIndex >= 0
          ? [...config.blocks.slice(0, overIndex + 1), block, ...config.blocks.slice(overIndex + 1)]
          : [...config.blocks, block];
      setConfig(updatePageConfigBlocks(config, blocks));
      setSelectedId(block.id);
      return;
    }

    if (active.id !== over.id) {
      const oldIndex = config.blocks.findIndex((b) => b.id === active.id);
      const newIndex = config.blocks.findIndex((b) => b.id === over.id);
      if (oldIndex >= 0 && newIndex >= 0) {
        setConfig(updatePageConfigBlocks(config, arrayMove(config.blocks, oldIndex, newIndex)));
      }
    }
  };

  const handleBlockChange = (block: BlockNode) => {
    if (!config) return;
    setConfig(updatePageConfigBlocks(config, updateBlockInTree(config.blocks, block.id, () => block)));
  };

  const handleDelete = (blockId: string) => {
    if (!config) return;
    setConfig(updatePageConfigBlocks(config, removeBlockFromTree(config.blocks, blockId)));
    if (selectedId === blockId) setSelectedId(null);
  };

  const handleSave = () => {
    if (!config) return;
    try {
      validatePageConfig(config);
      saveMutation.mutate(config);
    } catch (e) {
      setSnack({ msg: e instanceof Error ? e.message : '配置校验失败', severity: 'error' });
    }
  };

  const handlePublish = async () => {
    if (!config) return;
    try {
      validatePageConfig(config);
      await saveMutation.mutateAsync(config);
      publishMutation.mutate();
    } catch (e) {
      setSnack({ msg: e instanceof Error ? e.message : '发布失败', severity: 'error' });
    }
  };

  if (isLoading || !config || !data) {
    return <Typography>加载中...</Typography>;
  }

  const dragOverlayBlock = selectedBlock;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography variant="h5">{data.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            /{data.slug} · {data.status}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" onClick={() => setMetaOpen(true)}>
            页面设置
          </Button>
          <Button variant="outlined" onClick={() => navigate('/pages')}>
            返回
          </Button>
          <Button variant="contained" onClick={handleSave} disabled={saveMutation.isPending}>
            保存草稿
          </Button>
          <Button variant="contained" color="success" onClick={handlePublish} disabled={publishMutation.isPending}>
            发布
          </Button>
        </Box>
      </Box>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <Grid container spacing={2} sx={{ height: 'calc(100vh - 180px)' }}>
          <Grid item xs={12} md={2} sx={{ height: '100%' }}>
            <ComponentPalette onAdd={handleAddBlock} />
          </Grid>
          <Grid item xs={12} md={5} sx={{ height: '100%', overflow: 'auto' }}>
            <SortableContext items={config.blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
              <BuilderCanvas blocks={config.blocks} selectedId={selectedId} onSelect={setSelectedId} />
            </SortableContext>
          </Grid>
          <Grid item xs={12} md={2} sx={{ height: '100%' }}>
            <PropertyPanel block={selectedBlock} onChange={handleBlockChange} onDelete={handleDelete} />
          </Grid>
          <Grid item xs={12} md={3} sx={{ height: '100%' }}>
            <PreviewPanel
              slug={data.slug}
              token={token}
              mode={previewMode}
              onModeChange={setPreviewMode}
            />
          </Grid>
        </Grid>
        <DragOverlay>
          {dragOverlayBlock ? (
            <Box sx={{ opacity: 0.8, pointerEvents: 'none' }}>
              <BlockPreview block={dragOverlayBlock} />
            </Box>
          ) : null}
        </DragOverlay>
      </DndContext>

      <Dialog open={metaOpen} onClose={() => setMetaOpen(false)}>
        <DialogTitle>页面设置</DialogTitle>
        <DialogContent sx={{ pt: 1, minWidth: 360 }}>
          <TextField
            fullWidth
            label="页面标题"
            margin="dense"
            value={config.meta.title}
            onChange={(e) => setConfig({ ...config, meta: { ...config.meta, title: e.target.value } })}
          />
          <TextField
            fullWidth
            label="背景色"
            type="color"
            margin="dense"
            value={config.meta.backgroundColor || '#f5f5f5'}
            onChange={(e) =>
              setConfig({ ...config, meta: { ...config.meta, backgroundColor: e.target.value } })
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMetaOpen(false)}>关闭</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)}>
        {snack ? <Alert severity={snack.severity}>{snack.msg}</Alert> : undefined}
      </Snackbar>
    </Box>
  );
}
