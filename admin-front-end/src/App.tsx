import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, CssBaseline, CircularProgress, Box } from '@mui/material';
import { theme } from './app/theme';
import { AuthProvider, useAuth } from './app/AuthProvider';
import { Layout } from './app/Layout';
import { LoginPage } from './features/auth/LoginPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { PagesPage } from './features/pages/PagesPage';
import { TenantsPage } from './features/tenants/TenantsPage';
import { PageBuilderPage } from './features/builder/PageBuilderPage';
import { AssetsPage } from './features/assets/AssetsPage';
import { AppSettingsPage } from './features/settings/AppSettingsPage';
import { ThemeSettingsPage } from './features/settings/ThemeSettingsPage';

const queryClient = new QueryClient();

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="pages" element={<PagesPage />} />
        <Route path="pages/:id/builder" element={<PageBuilderPage />} />
        <Route path="assets" element={<AssetsPage />} />
        <Route path="settings/app" element={<AppSettingsPage />} />
        <Route path="settings/theme" element={<ThemeSettingsPage />} />
        <Route path="tenants" element={<TenantsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
