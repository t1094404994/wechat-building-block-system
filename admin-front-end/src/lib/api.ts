import { API_BASE_URL } from '../config/env';

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
  tenantId: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

class ApiClient {
  private token: string | null = localStorage.getItem('token');
  private tenantId: string | null = localStorage.getItem('tenantId');

  setToken(token: string | null) {
    this.token = token;
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }

  setTenantId(tenantId: string | null) {
    this.tenantId = tenantId;
    if (tenantId) localStorage.setItem('tenantId', tenantId);
    else localStorage.removeItem('tenantId');
  }

  getTenantId() {
    return this.tenantId;
  }

  private headers(): HeadersInit {
    const h: HeadersInit = { 'Content-Type': 'application/json' };
    if (this.token) h['Authorization'] = `Bearer ${this.token}`;
    if (this.tenantId) h['X-Tenant-Id'] = this.tenantId;
    return h;
  }

  async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: { ...this.headers(), ...options.headers },
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || 'Request failed');
    }
    if (res.status === 204) return undefined as T;
    return res.json();
  }

  login(email: string, password: string) {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  getMe() {
    return this.request<{ user: User }>('/auth/me');
  }

  getTenants() {
    return this.request<{ tenants: Tenant[] }>('/tenants');
  }

  createTenant(data: CreateTenantInput) {
    return this.request<{ tenant: Tenant }>('/tenants', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  getPages() {
    return this.request<{ pages: PageListItem[] }>('/pages');
  }

  getPage(id: string) {
    return this.request<{ page: PageDetail }>(`/pages/${id}`);
  }

  createPage(data: { slug: string; title: string }) {
    return this.request<{ page: PageDetail }>('/pages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  updatePage(id: string, data: Partial<{ slug: string; title: string; config: unknown }>) {
    return this.request<{ page: PageDetail }>(`/pages/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  publishPage(id: string) {
    return this.request<{ page: PageDetail }>(`/pages/${id}/publish`, { method: 'POST' });
  }

  deletePage(id: string) {
    return this.request<void>(`/pages/${id}`, { method: 'DELETE' });
  }

  getComponentRegistry() {
    return this.request<{ components: import('@repo/shared').ComponentDefinition[] }>(
      '/components/registry'
    );
  }
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  wechatAppId: string;
  status: string;
  createdAt: string;
  _count?: { pages: number; users: number };
}

export interface CreateTenantInput {
  name: string;
  slug: string;
  wechatAppId: string;
  wechatAppSecret: string;
}

export interface PageListItem {
  id: string;
  slug: string;
  title: string;
  status: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PageDetail extends PageListItem {
  config: import('@repo/shared').PageConfig;
  publishedConfig: import('@repo/shared').PageConfig | null;
}

export const api = new ApiClient();
