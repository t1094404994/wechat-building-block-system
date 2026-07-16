import { Typography, Paper, Box } from '@mui/material';
import { useAuth } from '../../app/AuthProvider';

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        欢迎使用积木系统
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Typography variant="body1" gutterBottom>
          当前用户: {user?.email} ({user?.role})
        </Typography>
        <Typography variant="body2" color="text.secondary">
          在「页面」中管理小程序页面，使用拖拽搭建器配置模块化组件，发布后小程序将通过 AppID 拉取配置并渲染。
        </Typography>
      </Paper>
    </Box>
  );
}
