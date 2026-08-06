declare const TARO_APP_API_BASE_URL: string;
declare const TARO_APP_WECHAT_APP_ID: string;

export const API_BASE_URL = TARO_APP_API_BASE_URL;
export const WECHAT_APP_ID = TARO_APP_WECHAT_APP_ID;

export function getPreviewToken(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  const params = new URLSearchParams(window.location.search);
  return params.get('token') || undefined;
}

export function isPreviewMode(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('preview') === '1';
}

export function getPreviewTenantId(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  const params = new URLSearchParams(window.location.search);
  return params.get('tenantId') || undefined;
}

export function getPreviewMode(): string {
  if (typeof window === 'undefined') return 'draft';
  return new URLSearchParams(window.location.search).get('mode') || 'draft';
}
