import { useRef, useState } from 'react';
import { Box, Button, CircularProgress, Dialog, DialogContent, DialogTitle, Grid, Typography } from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

interface AssetPickerProps {
  onSelect: (url: string) => void;
  label?: string;
}

export function AssetPicker({ onSelect, label = '选择素材' }: AssetPickerProps) {
  const [open, setOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['assets'],
    queryFn: () => api.getAssets(),
    enabled: open,
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => api.uploadAsset(file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['assets'] }),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadMutation.mutate(file);
    e.target.value = '';
  };

  return (
    <>
      <Button size="small" onClick={() => setOpen(true)} sx={{ mt: 0.5 }}>
        {label}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          素材库
          <Button
            size="small"
            variant="outlined"
            sx={{ ml: 2 }}
            onClick={() => fileRef.current?.click()}
            disabled={uploadMutation.isPending}
          >
            {uploadMutation.isPending ? '上传中...' : '上传图片'}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleFileChange}
          />
        </DialogTitle>
        <DialogContent>
          {isLoading ? (
            <CircularProgress size={24} />
          ) : (
            <Grid container spacing={2}>
              {data?.assets.map((asset) => (
                <Grid item xs={4} sm={3} key={asset.id}>
                  <Box
                    sx={{
                      cursor: 'pointer',
                      border: '1px solid #eee',
                      borderRadius: 1,
                      overflow: 'hidden',
                      '&:hover': { borderColor: '#1677ff' },
                    }}
                    onClick={() => {
                      onSelect(asset.url);
                      setOpen(false);
                    }}
                  >
                    <Box
                      component="img"
                      src={asset.url}
                      alt={asset.filename}
                      sx={{ width: '100%', height: 80, objectFit: 'cover' }}
                    />
                    <Typography variant="caption" noWrap sx={{ p: 0.5, display: 'block' }}>
                      {asset.filename}
                    </Typography>
                  </Box>
                </Grid>
              ))}
              {!data?.assets.length && (
                <Typography color="text.secondary">暂无素材，请上传</Typography>
              )}
            </Grid>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
