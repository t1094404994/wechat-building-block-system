export const PAGE_CONFIG_VERSION = '1.0' as const;

export const API_PATHS = {
  AUTH_LOGIN: '/auth/login',
  TENANTS: '/tenants',
  PAGES: '/pages',
  COMPONENTS_REGISTRY: '/components/registry',
  WECHAT_PAGE_CONFIG: '/wechat/config/pages',
  PREVIEW_PAGE_CONFIG: '/preview/pages',
} as const;

export const USER_ROLES = ['SUPER_ADMIN', 'TENANT_ADMIN', 'EDITOR', 'VIEWER'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const PAGE_STATUS = ['DRAFT', 'PUBLISHED'] as const;
export type PageStatus = (typeof PAGE_STATUS)[number];

export const TENANT_STATUS = ['ACTIVE', 'INACTIVE'] as const;
export type TenantStatus = (typeof TENANT_STATUS)[number];

export const COMPONENT_TYPES = [
  'Text',
  'Image',
  'Banner',
  'Button',
  'Grid',
  'Spacer',
] as const;
export type ComponentType = (typeof COMPONENT_TYPES)[number];

export const MAX_NESTING_DEPTH = 3;
