import { useRef } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  IconButton,
  Paper,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useAuth } from '../../app/AuthProvider';

export function AssetsPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { tenantId, user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['assets', tenantId],
    queryFn: () => api.getAssets(),
    enabled: Boolean(tenantId) || user?.role === 'SUPER_ADMIN',
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => api.uploadAsset(file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['assets'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteAsset(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['assets'] }),
  });

  if (user?.role === 'SUPER_ADMIN' && !tenantId) {
    return <Typography color="text.secondary">请先在顶部选择租户</Typography>;
  }

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => uploadMutation.mutate(file));
    }
    e.target.value = '';
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">素材库</Typography>
        <Button
          variant="contained"
          startIcon={<CloudUploadIcon />}
          onClick={() => fileRef.current?.click()}
          disabled={uploadMutation.isPending}
        >
          上传图片
        </Button>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={handleUpload} />
      </Box>

      {isLoading ? (
        <CircularProgress />
      ) : (
        <Grid container spacing={2}>
          {data?.assets.map((asset) => (
            <Grid item xs={6} sm={4} md={3} key={asset.id}>
              <Paper sx={{ overflow: 'hidden' }}>
                <Box
                  component="img"
                  src={asset.url}
                  alt={asset.filename}
                  sx={{ width: '100%', height: 140, objectFit: 'cover' }}
                />
                <Box sx={{ p: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" noWrap sx={{ flex: 1 }}>
                    {asset.filename}
                  </Typography>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => deleteMutation.mutate(asset.id)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Paper>
            </Grid>
          ))}
          {!data?.assets.length && (
            <Typography color="text.secondary">暂无素材</Typography>
          )}
        </Grid>
      )}
    </Box>
  );
}
