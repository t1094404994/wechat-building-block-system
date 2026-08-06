import { useCallback, useEffect, useMemo, useState } from 'react';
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
  IconButton,
  Tooltip,
} from '@mui/material';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import HistoryIcon from '@mui/icons-material/History';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import type { BlockNode, PageConfig, ComponentType } from '@repo/shared';
import {
  createBlockFromType,
  validatePageConfig,
  findBlock,
  findParentId,
  insertBlockAt,
  insertBlockIntoColumn,
  removeBlockFromTree,
  updateBlockInTree,
  updatePageConfigBlocks,
  duplicateBlockInTree,
  getAllBlockIds,
  canNestInto,
  getBlockDepth,
} from '@repo/shared';
import { api } from '../../lib/api';
import { ComponentPalette } from './ComponentPalette';
import { BuilderCanvas } from './BuilderCanvas';
import { PropertyPanel } from './PropertyPanel';
import { BlockPreview } from './BlockPreview';
import { LayerTree } from './LayerTree';
import { PreviewPanel } from '../preview/PreviewPanel';
import { VersionHistoryDialog } from './VersionHistoryDialog';
import { useConfigHistory } from './hooks/useConfigHistory';

function parseDropTarget(overId: string | number): {
  containerId?: string;
  columnIndex?: number;
  isRoot?: boolean;
  isContainer?: boolean;
} {
  const id = String(overId);
  if (id === 'root-canvas') return { isRoot: true, containerId: undefined };
  if (id.startsWith('grid-col-')) {
    const rest = id.slice('grid-col-'.length);
    const lastDash = rest.lastIndexOf('-');
    const containerId = rest.slice(0, lastDash);
    const columnIndex = Number(rest.slice(lastDash + 1));
    return { containerId, columnIndex, isContainer: true };
  }
  if (id.startsWith('container-')) {
    return { containerId: id.replace('container-', ''), isContainer: true };
  }
  return {};
}

export function PageBuilderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'draft' | 'published'>('draft');
  const [snack, setSnack] = useState<{ msg: string; severity: 'success' | 'error' } | null>(null);
  const [metaOpen, setMetaOpen] = useState(false);
  const [versionOpen, setVersionOpen] = useState(false);
  const [pageSlug, setPageSlug] = useState('');
  const [pageTitle, setPageTitle] = useState('');

  const token = localStorage.getItem('token') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['page', id],
    queryFn: async () => {
      const res = await api.getPage(id!);
      return res.page;
    },
    enabled: Boolean(id),
  });

  const {
    present: config,
    setPresent: setConfig,
    reset: resetConfig,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useConfigHistory<PageConfig | null>(null);

  useEffect(() => {
    if (data) {
      resetConfig(data.config);
      setPageSlug(data.slug);
      setPageTitle(data.title);
    }
  }, [data, resetConfig]);

  const saveMutation = useMutation({
    mutationFn: (cfg: PageConfig) =>
      api.updatePage(id!, { config: cfg, slug: pageSlug, title: pageTitle }),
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

  const unpublishMutation = useMutation({
    mutationFn: () => api.unpublishPage(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['page', id] });
      setSnack({ msg: '已取消发布', severity: 'success' });
    },
    onError: (e: Error) => setSnack({ msg: e.message, severity: 'error' }),
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const selectedBlock = useMemo(() => {
    if (!config || !selectedId) return null;
    const found = findBlock(config.blocks, selectedId);
    return found?.block ?? null;
  }, [config, selectedId]);

  const allBlockIds = useMemo(
    () => (config ? getAllBlockIds(config.blocks) : []),
    [config]
  );

  const handleAddBlock = useCallback(
    (type: ComponentType, parentId?: string, column?: number) => {
      if (!config) return;
      const block = createBlockFromType(type, uuidv4());
      let blocks = config.blocks;
      if (parentId) {
        const parent = findBlock(blocks, parentId);
        if (!parent) return;
        const depth = getBlockDepth(blocks, parentId);
        if (!canNestInto(parent.block.type, depth)) {
          setSnack({ msg: '无法嵌套到此容器', severity: 'error' });
          return;
        }
        if (parent.block.type === 'Grid' && typeof column === 'number') {
          blocks = insertBlockIntoColumn(blocks, block, parentId, column);
        } else {
          blocks = insertBlockAt(blocks, block, parent.block.children?.length || 0, parentId);
        }
      } else {
        blocks = [...blocks, block];
      }
      setConfig(updatePageConfigBlocks(config, blocks));
      setSelectedId(block.id);
    },
    [config, setConfig]
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!config || !over) return;

    const activeData = active.data.current;
    const drop = parseDropTarget(over.id);

    if (activeData?.fromPalette) {
      const type = activeData.type as ComponentType;
      const block = createBlockFromType(type, uuidv4());

      if (drop.isRoot) {
        setConfig(updatePageConfigBlocks(config, [...config.blocks, block]));
      } else if (drop.isContainer && drop.containerId) {
        const parent = findBlock(config.blocks, drop.containerId);
        if (!parent) return;
        const depth = getBlockDepth(config.blocks, drop.containerId);
        if (!canNestInto(parent.block.type, depth)) {
          setSnack({ msg: '无法嵌套到此容器', severity: 'error' });
          return;
        }
        let blocks: BlockNode[];
        if (typeof drop.columnIndex === 'number') {
          blocks = insertBlockIntoColumn(config.blocks, block, drop.containerId, drop.columnIndex);
        } else {
          blocks = insertBlockAt(
            config.blocks,
            block,
            parent.block.children?.length || 0,
            drop.containerId
          );
        }
        setConfig(updatePageConfigBlocks(config, blocks));
      } else {
        const overFound = findBlock(config.blocks, String(over.id));
        if (overFound) {
          const parentId = findParentId(config.blocks, overFound.parent);
          const blocks = insertBlockAt(config.blocks, block, overFound.index + 1, parentId);
          setConfig(updatePageConfigBlocks(config, blocks));
        } else {
          setConfig(updatePageConfigBlocks(config, [...config.blocks, block]));
        }
      }
      setSelectedId(block.id);
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    let blocks = config.blocks;
    const activeFound = findBlock(blocks, activeId);
    if (!activeFound) return;

    const activeBlock = structuredClone(activeFound.block);
    blocks = removeBlockFromTree(blocks, activeId);

    if (drop.isRoot) {
      blocks = [...blocks, activeBlock];
    } else if (drop.isContainer && drop.containerId) {
      const parent = findBlock(blocks, drop.containerId);
      if (!parent) return;
      const depth = getBlockDepth(blocks, drop.containerId);
      if (!canNestInto(parent.block.type, depth)) return;
      if (typeof drop.columnIndex === 'number') {
        blocks = insertBlockIntoColumn(blocks, activeBlock, drop.containerId, drop.columnIndex);
      } else {
        blocks = insertBlockAt(blocks, activeBlock, parent.block.children?.length || 0, drop.containerId);
      }
    } else {
      const overFound = findBlock(blocks, overId);
      if (!overFound) {
        blocks = [...blocks, activeBlock];
      } else {
        const parentId = findParentId(blocks, overFound.parent);
        blocks = insertBlockAt(blocks, activeBlock, overFound.index + 1, parentId);
      }
    }

    setConfig(updatePageConfigBlocks(config, blocks));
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

  const handleDuplicate = (blockId: string) => {
    if (!config) return;
    const blocks = duplicateBlockInTree(config.blocks, blockId, uuidv4());
    setConfig(updatePageConfigBlocks(config, blocks));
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

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  if (isLoading || !config || !data) {
    return <Typography>加载中...</Typography>;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography variant="h5">{data.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            /{data.slug} · {data.status}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Tooltip title="撤销 (Ctrl+Z)">
            <span>
              <IconButton onClick={undo} disabled={!canUndo} size="small">
                <UndoIcon />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="重做 (Ctrl+Shift+Z)">
            <span>
              <IconButton onClick={redo} disabled={!canRedo} size="small">
                <RedoIcon />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="版本历史">
            <IconButton onClick={() => setVersionOpen(true)} size="small">
              <HistoryIcon />
            </IconButton>
          </Tooltip>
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
          {data.status === 'PUBLISHED' && (
            <Button variant="outlined" color="warning" onClick={() => unpublishMutation.mutate()} disabled={unpublishMutation.isPending}>
              取消发布
            </Button>
          )}
        </Box>
      </Box>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <Grid container spacing={2} sx={{ height: 'calc(100vh - 180px)' }}>
          <Grid item xs={12} md={2} sx={{ height: '100%', overflow: 'auto' }}>
            <ComponentPalette onAdd={(type) => handleAddBlock(type)} />
          </Grid>
          <Grid item xs={12} md={4} sx={{ height: '100%', overflow: 'auto' }}>
            <SortableContext items={allBlockIds} strategy={verticalListSortingStrategy}>
              <BuilderCanvas blocks={config.blocks} selectedId={selectedId} onSelect={setSelectedId} />
            </SortableContext>
          </Grid>
          <Grid item xs={12} md={2} sx={{ height: '100%', overflow: 'auto' }}>
            <LayerTree blocks={config.blocks} selectedId={selectedId} onSelect={setSelectedId} />
          </Grid>
          <Grid item xs={12} md={2} sx={{ height: '100%' }}>
            <PropertyPanel
              block={selectedBlock}
              onChange={handleBlockChange}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
              onAddChild={(parentId, type, column) => handleAddBlock(type, parentId, column)}
            />
          </Grid>
          <Grid item xs={12} md={2} sx={{ height: '100%' }}>
            <PreviewPanel slug={data.slug} token={token} mode={previewMode} onModeChange={setPreviewMode} />
          </Grid>
        </Grid>
        <DragOverlay>
          {selectedBlock ? (
            <Box sx={{ opacity: 0.8, pointerEvents: 'none' }}>
              <BlockPreview block={selectedBlock} />
            </Box>
          ) : null}
        </DragOverlay>
      </DndContext>

      <Dialog open={metaOpen} onClose={() => setMetaOpen(false)}>
        <DialogTitle>页面设置</DialogTitle>
        <DialogContent sx={{ pt: 1, minWidth: 360 }}>
          <TextField
            fullWidth
            label="页面 Slug"
            margin="dense"
            value={pageSlug}
            onChange={(e) => setPageSlug(e.target.value)}
            helperText="小写字母、数字、连字符"
          />
          <TextField
            fullWidth
            label="页面标题"
            margin="dense"
            value={config.meta.title}
            onChange={(e) => {
              setPageTitle(e.target.value);
              setConfig({ ...config, meta: { ...config.meta, title: e.target.value } });
            }}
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

      <VersionHistoryDialog
        pageId={id!}
        open={versionOpen}
        onClose={() => setVersionOpen(false)}
        onRestored={async () => {
          const res = await api.getPage(id!);
          resetConfig(res.page.config);
          queryClient.invalidateQueries({ queryKey: ['page', id] });
          setSnack({ msg: '已恢复版本', severity: 'success' });
        }}
      />

      <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)}>
        {snack ? <Alert severity={snack.severity}>{snack.msg}</Alert> : undefined}
      </Snackbar>
    </Box>
  );
}
