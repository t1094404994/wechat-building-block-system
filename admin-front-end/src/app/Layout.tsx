import {
  AppBar,
  Box,
  Button,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Toolbar,
  Typography,
} from '@mui/material';
import { Outlet, Link as RouterLink, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from './AuthProvider';
import { api } from '../lib/api';

export function Layout() {
  const { user, logout, tenantId, setTenantId } = useAuth();
  const navigate = useNavigate();

  const { data: tenantsData } = useQuery({
    queryKey: ['tenants'],
    queryFn: () => api.getTenants(),
    enabled: user?.role === 'SUPER_ADMIN',
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component={RouterLink} to="/" sx={{ color: 'inherit', textDecoration: 'none', mr: 3 }}>
            积木系统
          </Typography>
          <Button color="inherit" component={RouterLink} to="/pages">
            页面
          </Button>
          <Button color="inherit" component={RouterLink} to="/assets">
            素材
          </Button>
          <Button color="inherit" component={RouterLink} to="/settings/app">
            应用设置
          </Button>
          <Button color="inherit" component={RouterLink} to="/settings/theme">
            主题
          </Button>
          {user?.role === 'SUPER_ADMIN' && (
            <Button color="inherit" component={RouterLink} to="/tenants">
              租户
            </Button>
          )}
          <Box sx={{ flexGrow: 1 }} />
          {user?.role === 'SUPER_ADMIN' && tenantsData?.tenants && (
            <FormControl size="small" sx={{ minWidth: 180, mr: 2 }} variant="standard">
              <InputLabel sx={{ color: 'white' }}>当前租户</InputLabel>
              <Select
                value={tenantId || ''}
                onChange={(e) => setTenantId(e.target.value || null)}
                sx={{ color: 'white', '.MuiSvgIcon-root': { color: 'white' } }}
                label="当前租户"
              >
                <MenuItem value="">未选择</MenuItem>
                {tenantsData.tenants.map((t) => (
                  <MenuItem key={t.id} value={t.id}>
                    {t.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          <Typography variant="body2" sx={{ mr: 2 }}>
            {user?.email}
          </Typography>
          <Button color="inherit" onClick={handleLogout}>
            退出
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" sx={{ py: 3, flex: 1 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
