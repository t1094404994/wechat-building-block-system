import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  Paper,
  Snackbar,
  Alert,
  Switch,
  TextField,
  Typography,
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AppConfig, TabBarItem } from '@repo/shared';
import { api } from '../../lib/api';
import { useAuth } from '../../app/AuthProvider';

export function AppSettingsPage() {
  const queryClient = useQueryClient();
  const { tenantId, user } = useAuth();
  const effectiveTenantId = user?.role === 'SUPER_ADMIN' ? tenantId : user?.tenantId || tenantId;
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [snack, setSnack] = useState<{ msg: string; severity: 'success' | 'error' } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['app-config', effectiveTenantId],
    queryFn: () => api.getAppConfig(),
    enabled: Boolean(effectiveTenantId),
  });

  useEffect(() => {
    if (data?.appConfig) setConfig(data.appConfig);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (cfg: AppConfig) => api.updateAppConfig(cfg),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['app-config'] });
      setSnack({ msg: '保存成功', severity: 'success' });
    },
    onError: (e: Error) => setSnack({ msg: e.message, severity: 'error' }),
  });

  const publishMutation = useMutation({
    mutationFn: () => api.publishAppConfig(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['app-config'] });
      setSnack({ msg: '发布成功', severity: 'success' });
    },
    onError: (e: Error) => setSnack({ msg: e.message, severity: 'error' }),
  });

  const { data: pagesData } = useQuery({
    queryKey: ['pages', effectiveTenantId],
    queryFn: () => api.getPages(),
    enabled: Boolean(effectiveTenantId),
  });

  if (!effectiveTenantId) {
    return (
      <Typography color="text.secondary">
        {user?.role === 'SUPER_ADMIN' ? '请先在顶部选择租户' : '未绑定租户，无法加载应用设置'}
      </Typography>
    );
  }

  if (isLoading || !config) return <Typography>加载中...</Typography>;

  const updateTabBarItem = (index: number, patch: Partial<TabBarItem>) => {
    const list = [...config.tabBar.list];
    list[index] = { ...list[index], ...patch };
    setConfig({ ...config, tabBar: { ...config.tabBar, list } });
  };

  const addTabBarItem = () => {
    if (config.tabBar.list.length >= 5) return;
    setConfig({
      ...config,
      tabBar: {
        ...config.tabBar,
        list: [...config.tabBar.list, { text: '新标签', pageSlug: 'home' }],
      },
    });
  };

  const removeTabBarItem = (index: number) => {
    setConfig({
      ...config,
      tabBar: {
        ...config.tabBar,
        list: config.tabBar.list.filter((_, i) => i !== index),
      },
    });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Box>
          <Typography variant="h5">应用设置</Typography>
          {data?.publishedAppConfig && (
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
            <Typography variant="h6" gutterBottom>窗口设置</Typography>
            <TextField
              fullWidth
              label="导航栏标题"
              margin="dense"
              value={config.window.navigationBarTitleText}
              onChange={(e) =>
                setConfig({
                  ...config,
                  window: { ...config.window, navigationBarTitleText: e.target.value },
                })
              }
            />
            <TextField
              fullWidth
              label="导航栏背景色"
              type="color"
              margin="dense"
              value={config.window.navigationBarBackgroundColor}
              onChange={(e) =>
                setConfig({
                  ...config,
                  window: { ...config.window, navigationBarBackgroundColor: e.target.value },
                })
              }
            />
            <TextField
              fullWidth
              label="首页 Slug"
              margin="dense"
              value={config.homePageSlug}
              onChange={(e) => setConfig({ ...config, homePageSlug: e.target.value })}
              helperText="小程序启动时加载的页面"
            />
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">TabBar</Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={config.tabBar.enabled}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        tabBar: { ...config.tabBar, enabled: e.target.checked },
                      })
                    }
                  />
                }
                label="启用"
              />
            </Box>
            <Divider sx={{ my: 2 }} />
            {config.tabBar.list.map((item, index) => (
              <Box key={index} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
                <TextField
                  size="small"
                  label="文字"
                  value={item.text}
                  onChange={(e) => updateTabBarItem(index, { text: e.target.value })}
                  sx={{ flex: 1 }}
                />
                <TextField
                  size="small"
                  select
                  label="页面"
                  value={item.pageSlug}
                  onChange={(e) => updateTabBarItem(index, { pageSlug: e.target.value })}
                  sx={{ flex: 1 }}
                  SelectProps={{ native: true }}
                >
                  {pagesData?.pages.map((p) => (
                    <option key={p.id} value={p.slug}>
                      {p.title} ({p.slug})
                    </option>
                  ))}
                </TextField>
                <IconButton size="small" color="error" onClick={() => removeTabBarItem(index)}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}
            <Button startIcon={<AddIcon />} size="small" onClick={addTabBarItem} disabled={config.tabBar.list.length >= 5}>
              添加标签
            </Button>
            <TextField
              fullWidth
              label="背景色"
              type="color"
              margin="dense"
              value={config.tabBar.backgroundColor}
              onChange={(e) =>
                setConfig({
                  ...config,
                  tabBar: { ...config.tabBar, backgroundColor: e.target.value },
                })
              }
            />
            <TextField
              fullWidth
              label="未选中颜色"
              type="color"
              margin="dense"
              value={config.tabBar.color}
              onChange={(e) =>
                setConfig({
                  ...config,
                  tabBar: { ...config.tabBar, color: e.target.value },
                })
              }
            />
            <TextField
              fullWidth
              label="选中颜色"
              type="color"
              margin="dense"
              value={config.tabBar.selectedColor}
              onChange={(e) =>
                setConfig({
                  ...config,
                  tabBar: { ...config.tabBar, selectedColor: e.target.value },
                })
              }
            />
            <TextField
              fullWidth
              select
              label="切换动画"
              margin="dense"
              value={config.tabBar.transition || 'fade'}
              onChange={(e) =>
                setConfig({
                  ...config,
                  tabBar: {
                    ...config.tabBar,
                    transition: e.target.value as AppConfig['tabBar']['transition'],
                  },
                })
              }
              SelectProps={{ native: true }}
              helperText="Tab 切换时页面内容的过渡效果"
            >
              <option value="none">无动画</option>
              <option value="fade">淡入</option>
              <option value="slide">左右滑动</option>
              <option value="slide-up">上滑浮现</option>
              <option value="zoom">缩放</option>
            </TextField>
            <TextField
              fullWidth
              type="number"
              label="动画时长 (ms)"
              margin="dense"
              value={config.tabBar.transitionDuration ?? 280}
              inputProps={{ min: 100, max: 1000, step: 20 }}
              onChange={(e) =>
                setConfig({
                  ...config,
                  tabBar: {
                    ...config.tabBar,
                    transitionDuration: Number(e.target.value) || 280,
                  },
                })
              }
              disabled={!config.tabBar.transition || config.tabBar.transition === 'none'}
            />
            <TextField
              fullWidth
              select
              label="边框样式"
              margin="dense"
              value={config.tabBar.borderStyle}
              onChange={(e) =>
                setConfig({
                  ...config,
                  tabBar: {
                    ...config.tabBar,
                    borderStyle: e.target.value as 'black' | 'white',
                  },
                })
              }
              SelectProps={{ native: true }}
            >
              <option value="black">深色边框</option>
              <option value="white">浅色边框</option>
            </TextField>
          </Paper>
        </Grid>
      </Grid>

      <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)}>
        {snack ? <Alert severity={snack.severity}>{snack.msg}</Alert> : undefined}
      </Snackbar>
    </Box>
  );
}
