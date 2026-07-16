import { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

export function TenantsPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    wechatAppId: '',
    wechatAppSecret: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['tenants'],
    queryFn: () => api.getTenants(),
  });

  const createMutation = useMutation({
    mutationFn: () => api.createTenant(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] });
      setOpen(false);
      setForm({ name: '', slug: '', wechatAppId: '', wechatAppSecret: '' });
    },
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">租户管理</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          新建租户
        </Button>
      </Box>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>名称</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell>AppID</TableCell>
              <TableCell>状态</TableCell>
              <TableCell>页面数</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5}>加载中...</TableCell>
              </TableRow>
            ) : (
              data?.tenants.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>{t.name}</TableCell>
                  <TableCell>{t.slug}</TableCell>
                  <TableCell>{t.wechatAppId}</TableCell>
                  <TableCell>{t.status}</TableCell>
                  <TableCell>{t._count?.pages ?? 0}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>新建租户</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="名称"
            margin="dense"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <TextField
            fullWidth
            label="Slug"
            margin="dense"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
          <TextField
            fullWidth
            label="微信小程序 AppID"
            margin="dense"
            value={form.wechatAppId}
            onChange={(e) => setForm({ ...form, wechatAppId: e.target.value })}
          />
          <TextField
            fullWidth
            label="微信小程序 AppSecret"
            margin="dense"
            type="password"
            value={form.wechatAppSecret}
            onChange={(e) => setForm({ ...form, wechatAppSecret: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button variant="contained" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
            创建
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
