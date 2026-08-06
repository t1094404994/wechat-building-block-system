import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Snackbar,
  Alert,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ThemeConfig } from '@repo/shared';
import { api } from '../../lib/api';
import { useAuth } from '../../app/AuthProvider';

const TOKEN_FIELDS: { key: keyof ThemeConfig['tokens']; label: string; type?: string }[] = [
  { key: 'primaryColor', label: '主色', type: 'color' },
  { key: 'successColor', label: '成功色', type: 'color' },
  { key: 'warningColor', label: '警告色', type: 'color' },
  { key: 'textColor', label: '文字色', type: 'color' },
  { key: 'textColorSecondary', label: '次要文字色', type: 'color' },
  { key: 'backgroundColor', label: '背景色', type: 'color' },
  { key: 'borderRadius', label: '圆角 (px)' },
  { key: 'fontSizeBase', label: '基础字号 (px)' },
];

export function ThemeSettingsPage() {
  const queryClient = useQueryClient();
  const { tenantId, user } = useAuth();
  const effectiveTenantId = user?.role === 'SUPER_ADMIN' ? tenantId : user?.tenantId || tenantId;
  const [config, setConfig] = useState<ThemeConfig | null>(null);
  const [snack, setSnack] = useState<{ msg: string; severity: 'success' | 'error' } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['theme', effectiveTenantId],
    queryFn: () => api.getThemeConfig(),
    enabled: Boolean(effectiveTenantId),
  });

  useEffect(() => {
    if (data?.themeConfig) setConfig(data.themeConfig);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (cfg: ThemeConfig) => api.updateThemeConfig(cfg),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['theme'] });
      setSnack({ msg: '保存成功', severity: 'success' });
    },
    onError: (e: Error) => setSnack({ msg: e.message, severity: 'error' }),
  });

  const publishMutation = useMutation({
    mutationFn: () => api.publishThemeConfig(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['theme'] });
      setSnack({ msg: '发布成功', severity: 'success' });
    },
    onError: (e: Error) => setSnack({ msg: e.message, severity: 'error' }),
  });

  if (!effectiveTenantId) {
    return (
      <Typography color="text.secondary">
        {user?.role === 'SUPER_ADMIN' ? '请先在顶部选择租户' : '未绑定租户，无法加载主题设置'}
      </Typography>
    );
  }

  if (isLoading || !config) return <Typography>加载中...</Typography>;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Box>
          <Typography variant="h5">主题设置</Typography>
          {data?.publishedThemeConfig && (
            <Chip size="small" label="已发布" color="success" sx={{ mt: 1 }} />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" onClick={() => saveMutation.mutate(config)} disabled={saveMutation.isPending}>
            保存草稿
          </Button>
          <Button variant="contained" color="success" onClick={() => publishMutation.mutate()} disabled={publishMutation.isPending}>
            发布
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>设计 Token</Typography>
            {TOKEN_FIELDS.map(({ key, label, type }) => (
              <TextField
                key={key}
                fullWidth
                label={label}
                type={type || 'number'}
                margin="dense"
                value={config.tokens[key]}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    tokens: {
                      ...config.tokens,
                      [key]: type === 'color' ? e.target.value : Number(e.target.value),
                    },
                  })
                }
              />
            ))}
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>预览</Typography>
            <Box
              sx={{
                p: 3,
                borderRadius: `${config.tokens.borderRadius}px`,
                bgcolor: config.tokens.backgroundColor,
                color: config.tokens.textColor,
              }}
            >
              <Typography sx={{ fontSize: config.tokens.fontSizeBase, mb: 1 }}>
                示例文字
              </Typography>
              <Typography sx={{ color: config.tokens.textColorSecondary, mb: 2 }}>
                次要文字
              </Typography>
              <Button variant="contained" sx={{ bgcolor: config.tokens.primaryColor, mr: 1 }}>
                主要按钮
              </Button>
              <Button variant="contained" sx={{ bgcolor: config.tokens.successColor, mr: 1 }}>
                成功
              </Button>
              <Button variant="contained" sx={{ bgcolor: config.tokens.warningColor }}>
                警告
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)}>
        {snack ? <Alert severity={snack.severity}>{snack.msg}</Alert> : undefined}
      </Snackbar>
    </Box>
  );
}
