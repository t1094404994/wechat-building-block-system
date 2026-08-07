import type {
  AppConfig,
  ThemeConfig,
  PageConfig,
  ComponentDefinition,
} from '@repo/shared';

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
  config: PageConfig;
  publishedConfig: PageConfig | null;
}

export interface PageVersionItem {
  id: string;
  version: number;
  createdAt: string;
  user: { email: string; name: string | null } | null;
}

export interface PageVersionDetail extends PageVersionItem {
  config: PageConfig;
}

export interface AssetItem {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export interface AppConfigResponse {
  appConfig: AppConfig;
  publishedAppConfig: AppConfig | null;
}

export interface ThemeConfigResponse {
  themeConfig: ThemeConfig;
  publishedThemeConfig: ThemeConfig | null;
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

  private headers(isJson = true): HeadersInit {
    const h: HeadersInit = {};
    if (isJson) h['Content-Type'] = 'application/json';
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

  createPage(data: { slug: string; title: string; config?: PageConfig }) {
    return this.request<{ page: PageDetail }>('/pages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  updatePage(id: string, data: Partial<{ slug: string; title: string; config: PageConfig }>) {
    return this.request<{ page: PageDetail }>(`/pages/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  publishPage(id: string) {
    return this.request<{ page: PageDetail }>(`/pages/${id}/publish`, { method: 'POST' });
  }

  unpublishPage(id: string) {
    return this.request<{ page: PageDetail }>(`/pages/${id}/unpublish`, { method: 'POST' });
  }

  deletePage(id: string) {
    return this.request<void>(`/pages/${id}`, { method: 'DELETE' });
  }

  getPageVersions(id: string) {
    return this.request<{ versions: PageVersionItem[] }>(`/pages/${id}/versions`);
  }

  getPageVersion(pageId: string, versionId: string) {
    return this.request<{ version: PageVersionDetail }>(`/pages/${pageId}/versions/${versionId}`);
  }

  restorePageVersion(pageId: string, versionId: string) {
    return this.request<{ page: PageDetail }>(`/pages/${pageId}/restore/${versionId}`, {
      method: 'POST',
    });
  }

  getComponentRegistry() {
    return this.request<{ components: ComponentDefinition[] }>('/components/registry');
  }

  getAppConfig() {
    return this.request<AppConfigResponse>('/app-config');
  }

  updateAppConfig(appConfig: AppConfig) {
    return this.request<AppConfigResponse>('/app-config', {
      method: 'PATCH',
      body: JSON.stringify({ appConfig }),
    });
  }

  publishAppConfig() {
    return this.request<AppConfigResponse>('/app-config/publish', { method: 'POST' });
  }

  unpublishAppConfig() {
    return this.request<AppConfigResponse>('/app-config/unpublish', { method: 'POST' });
  }

  getThemeConfig() {
    return this.request<ThemeConfigResponse>('/theme');
  }

  updateThemeConfig(themeConfig: ThemeConfig) {
    return this.request<ThemeConfigResponse>('/theme', {
      method: 'PATCH',
      body: JSON.stringify({ themeConfig }),
    });
  }

  publishThemeConfig() {
    return this.request<ThemeConfigResponse>('/theme/publish', { method: 'POST' });
  }

  getAssets() {
    return this.request<{ assets: AssetItem[] }>('/assets');
  }

  async uploadAsset(file: File) {
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1] || '');
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    return this.request<{ asset: AssetItem }>('/assets', {
      method: 'POST',
      body: JSON.stringify({
        filename: file.name,
        mimeType: file.type,
        data,
      }),
    });
  }

  deleteAsset(id: string) {
    return this.request<void>(`/assets/${id}`, { method: 'DELETE' });
  }
}

export const api = new ApiClient();
