import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../app/AuthProvider';

export function PagesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { tenantId, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['pages', tenantId],
    queryFn: () => api.getPages(),
    enabled: Boolean(tenantId) || user?.role === 'SUPER_ADMIN',
  });

  const createMutation = useMutation({
    mutationFn: () => api.createPage({ slug, title }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['pages'] });
      setOpen(false);
      navigate(`/pages/${res.page.id}/builder`);
    },
  });

  if (user?.role === 'SUPER_ADMIN' && !tenantId) {
    return (
      <Typography color="text.secondary">请先在顶部选择租户</Typography>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">页面管理</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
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
                    <IconButton onClick={() => navigate(`/pages/${page.id}/builder`)}>
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>新建页面</DialogTitle>
        <DialogContent sx={{ minWidth: 360, pt: 1 }}>
          <TextField
            fullWidth
            label="Slug"
            margin="dense"
            placeholder="home"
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
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button
            variant="contained"
            onClick={() => createMutation.mutate()}
            disabled={!slug || !title || createMutation.isPending}
          >
            创建
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
