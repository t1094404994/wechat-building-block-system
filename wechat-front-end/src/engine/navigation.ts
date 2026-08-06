import Taro from '@tarojs/taro';
import type { NavigationAction } from '@repo/shared';
import { navigationActionFromLegacyUrl } from '@repo/shared';
import { getPreviewToken, isPreviewMode } from '../config/env';

function getPreviewQuery(): string {
  if (typeof window === 'undefined' || !isPreviewMode()) return '';
  const params = new URLSearchParams(window.location.search);
  const next = new URLSearchParams();
  next.set('preview', '1');
  const token = getPreviewToken() || params.get('token');
  if (token) next.set('token', token);
  const mode = params.get('mode') || 'draft';
  next.set('mode', mode);
  const tenantId = params.get('tenantId');
  if (tenantId) next.set('tenantId', tenantId);
  return next.toString();
}

/** Navigate to a page slug, preserving preview context when in H5 preview. */
export function navigateToPage(slug: string, homePageSlug = 'home') {
  const previewQs = getPreviewQuery();
  const previewSuffix = previewQs ? `&${previewQs}` : '';

  if (slug === homePageSlug || slug === 'home') {
    const url = previewQs
      ? `/pages/index/index?${previewQs}`
      : '/pages/index/index';
    Taro.reLaunch({ url }).catch(() => {
      Taro.navigateTo({ url: `/pages/dynamic/index?slug=${encodeURIComponent(slug)}${previewSuffix}` });
    });
    return;
  }

  const url = `/pages/dynamic/index?slug=${encodeURIComponent(slug)}${previewSuffix}`;
  if (isPreviewMode()) {
    Taro.reLaunch({ url }).catch(() => {
      Taro.redirectTo({ url });
    });
  } else {
    Taro.navigateTo({ url }).catch(() => {
      Taro.redirectTo({ url });
    });
  }
}

export function executeNavigationAction(
  action: NavigationAction | undefined,
  legacyUrl?: string,
  homePageSlug = 'home'
) {
  const resolved = action?.type && action.type !== 'none'
    ? action
    : navigationActionFromLegacyUrl(legacyUrl);

  switch (resolved.type) {
    case 'page':
      navigateToPage(resolved.slug, homePageSlug);
      break;
    case 'url':
      Taro.navigateTo({ url: `/pages/webview/index?url=${encodeURIComponent(resolved.url)}` }).catch(() => {
        if (typeof window !== 'undefined') window.open(resolved.url, '_blank');
      });
      break;
    case 'phone':
      Taro.makePhoneCall({ phoneNumber: resolved.phone });
      break;
    default:
      break;
  }
}
