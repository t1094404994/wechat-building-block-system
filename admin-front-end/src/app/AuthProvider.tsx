import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, User } from '../lib/api';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setTenantId: (id: string | null) => void;
  tenantId: string | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [tenantId, setTenantIdState] = useState<string | null>(api.getTenantId());

  const syncTenantFromUser = useCallback((u: User) => {
    // Non-super-admins are bound to their tenant — always prefer JWT/user tenantId
    if (u.role !== 'SUPER_ADMIN' && u.tenantId) {
      api.setTenantId(u.tenantId);
      setTenantIdState(u.tenantId);
      return;
    }
    if (u.tenantId && !api.getTenantId()) {
      api.setTenantId(u.tenantId);
      setTenantIdState(u.tenantId);
    }
  }, []);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { user: u } = await api.getMe();
      setUser(u);
      syncTenantFromUser(u);
    } catch {
      api.setToken(null);
    } finally {
      setLoading(false);
    }
  }, [syncTenantFromUser]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email: string, password: string) => {
    const { token, user: u } = await api.login(email, password);
    api.setToken(token);
    setUser(u);
    syncTenantFromUser(u);
  };

  const logout = () => {
    api.setToken(null);
    api.setTenantId(null);
    setUser(null);
    setTenantIdState(null);
  };

  const setTenantId = (id: string | null) => {
    api.setTenantId(id);
    setTenantIdState(id);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setTenantId, tenantId }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
