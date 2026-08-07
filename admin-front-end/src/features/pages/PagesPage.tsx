import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  buildPageFromTemplate,
  pageTemplates,
  type PageTemplate,
} from '@repo/shared';
import { api } from '../../lib/api';
import { useAuth } from '../../app/AuthProvider';

const CATEGORY_LABEL: Record<PageTemplate['category'], string> = {
  basic: '基础',
  business: '业务',
  marketing: '营销',
};

export function PagesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { tenantId, user } = useAuth();
  const effectiveTenantId = user?.role === 'SUPER_ADMIN' ? tenantId : user?.tenantId || tenantId;
  const [open, setOpen] = useState(false);
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('#f5f5f5');
  const [templateId, setTemplateId] = useState('blank');
  const [category, setCategory] = useState<'all' | PageTemplate['category']>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filteredTemplates = useMemo(
    () => (category === 'all' ? pageTemplates : pageTemplates.filter((t) => t.category === category)),
    [category]
  );

  const selectedTemplate = useMemo(
    () => pageTemplates.find((t) => t.id === templateId) || pageTemplates[0],
    [templateId]
  );

  const { data, isLoading } = useQuery({
    queryKey: ['pages', effectiveTenantId],
    queryFn: () => api.getPages(),
    enabled: Boolean(effectiveTenantId),
  });

  const createMutation = useMutation({
    mutationFn: () => {
      const config = buildPageFromTemplate(templateId, { title, backgroundColor });
      return api.createPage({ slug, title, config });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['pages'] });
      setOpen(false);
      navigate(`/pages/${res.page.id}/builder`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deletePage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pages'] });
      setDeleteId(null);
    },
  });

  const unpublishMutation = useMutation({
    mutationFn: (id: string) => api.unpublishPage(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pages'] }),
  });

  const openCreate = () => {
    setTemplateId('blank');
    setCategory('all');
    setSlug('');
    setTitle('');
    setBackgroundColor('#f5f5f5');
    setOpen(true);
  };

  const selectTemplate = (tpl: PageTemplate) => {
    setTemplateId(tpl.id);
    setSlug((prev) => prev || tpl.suggestedSlug);
    setTitle((prev) => prev || tpl.suggestedTitle);
    if (tpl.id !== 'blank') {
      const built = tpl.build();
      setBackgroundColor(built.meta.backgroundColor || '#f5f5f5');
    }
  };

  if (!effectiveTenantId) {
    return (
      <Typography color="text.secondary">
        {user?.role === 'SUPER_ADMIN' ? '请先在顶部选择租户' : '未绑定租户'}
      </Typography>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">页面管理</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
          新建页面
        </Button>
      </Box>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>标题</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell>状态</TableCell>
              <TableCell>更新时间</TableCell>
              <TableCell align="right">操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5}>加载中...</TableCell>
              </TableRow>
            ) : (
              data?.pages.map((page) => (
                <TableRow key={page.id} hover>
                  <TableCell>{page.title}</TableCell>
                  <TableCell>{page.slug}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={page.status === 'PUBLISHED' ? '已发布' : '草稿'}
                      color={page.status === 'PUBLISHED' ? 'success' : 'default'}
                    />
                  </TableCell>
                  <TableCell>{new Date(page.updatedAt).toLocaleString()}</TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => navigate(`/pages/${page.id}/builder`)} title="编辑">
                      <EditIcon />
                    </IconButton>
                    {page.status === 'PUBLISHED' && (
                      <Button
                        size="small"
                        onClick={() => unpublishMutation.mutate(page.id)}
                        disabled={unpublishMutation.isPending}
                      >
                        取消发布
                      </Button>
                    )}
                    <IconButton color="error" onClick={() => setDeleteId(page.id)} title="删除">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>新建页面</DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            选择模板
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
            <Chip
              label="全部"
              size="small"
              color={category === 'all' ? 'primary' : 'default'}
              onClick={() => setCategory('all')}
            />
            {(Object.keys(CATEGORY_LABEL) as PageTemplate['category'][]).map((key) => (
              <Chip
                key={key}
                label={CATEGORY_LABEL[key]}
                size="small"
                color={category === key ? 'primary' : 'default'}
                onClick={() => setCategory(key)}
              />
            ))}
          </Box>
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            {filteredTemplates.map((tpl) => {
              const selected = tpl.id === templateId;
              return (
                <Grid item xs={6} sm={4} md={3} key={tpl.id}>
                  <Paper
                    variant="outlined"
                    onClick={() => selectTemplate(tpl)}
                    sx={{
                      p: 1.5,
                      cursor: 'pointer',
                      borderColor: selected ? 'primary.main' : 'divider',
                      borderWidth: selected ? 2 : 1,
                      bgcolor: selected ? 'rgba(22,119,255,0.04)' : 'background.paper',
                      height: '100%',
                    }}
                  >
                    <Box
                      sx={{
                        height: 48,
                        borderRadius: 1,
                        mb: 1,
                        background: `linear-gradient(135deg, ${tpl.previewColor}, ${tpl.previewColor}99)`,
                      }}
                    />
                    <Typography variant="subtitle2">{tpl.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {tpl.description}
                    </Typography>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>

          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            定制信息
            {selectedTemplate && (
              <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                基于「{selectedTemplate.name}」，创建后可在搭建器继续调整
              </Typography>
            )}
          </Typography>
          <TextField
            fullWidth
            label="Slug"
            margin="dense"
            placeholder={selectedTemplate?.suggestedSlug || 'home'}
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            helperText="小写字母、数字、连字符"
          />
          <TextField
            fullWidth
            label="标题"
            margin="dense"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <TextField
            fullWidth
            label="背景色"
            type="color"
            margin="dense"
            value={backgroundColor}
            onChange={(e) => setBackgroundColor(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button
            variant="contained"
            onClick={() => createMutation.mutate()}
            disabled={!slug || !title || createMutation.isPending}
          >
            创建并编辑
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)}>
        <DialogTitle>确认删除</DialogTitle>
        <DialogContent>
          <Typography>删除后不可恢复，确定删除此页面？</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>取消</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => deleteId && deleteMutation.mutate(deleteId)}
            disabled={deleteMutation.isPending}
          >
            删除
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
