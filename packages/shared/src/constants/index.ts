export const PAGE_CONFIG_VERSION = '1.0' as const;
export const APP_CONFIG_VERSION = '1.0' as const;
export const THEME_CONFIG_VERSION = '1.0' as const;

export const API_PATHS = {
  AUTH_LOGIN: '/auth/login',
  TENANTS: '/tenants',
  PAGES: '/pages',
  APP_CONFIG: '/app-config',
  THEME: '/theme',
  ASSETS: '/assets',
  COMPONENTS_REGISTRY: '/components/registry',
  WECHAT_PAGE_CONFIG: '/wechat/config/pages',
  WECHAT_APP_CONFIG: '/wechat/config/app',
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
  'Container',
  'Swiper',
  'List',
] as const;
export type ComponentType = (typeof COMPONENT_TYPES)[number];

/** Layout containers that accept child blocks */
export const CONTAINER_TYPES: ComponentType[] = ['Grid', 'Container'];

export const MAX_NESTING_DEPTH = 3;
