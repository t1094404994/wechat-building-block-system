import Taro from '@tarojs/taro';
import type { NavigationAction, TabTransitionType } from '@repo/shared';
import { navigationActionFromLegacyUrl } from '@repo/shared';
import { getPreviewToken, isPreviewMode } from '../config/env';

const TRANSITION_KEY = 'wbs_page_transition';

export interface PageTransitionPayload {
  type: TabTransitionType;
  duration: number;
  direction: 'left' | 'right' | 'none';
}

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

export function setPageTransition(payload: PageTransitionPayload) {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(TRANSITION_KEY, JSON.stringify(payload));
    }
  } catch {
    // ignore
  }
}

export function consumePageTransition(): PageTransitionPayload | null {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(TRANSITION_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(TRANSITION_KEY);
    return JSON.parse(raw) as PageTransitionPayload;
  } catch {
    return null;
  }
}

export interface NavigateToPageOptions {
  homePageSlug?: string;
  transition?: TabTransitionType;
  transitionDuration?: number;
  /** Tab list index delta for slide direction */
  direction?: 'left' | 'right' | 'none';
}

/** Navigate to a page slug, preserving preview context when in H5 preview. */
export function navigateToPage(slug: string, options: NavigateToPageOptions | string = {}) {
  const opts: NavigateToPageOptions =
    typeof options === 'string' ? { homePageSlug: options } : options;
  const homePageSlug = opts.homePageSlug || 'home';
  const transition = opts.transition || 'none';
  const duration = opts.transitionDuration ?? 280;
  const direction = opts.direction || 'none';

  if (transition !== 'none') {
    setPageTransition({ type: transition, duration, direction });
  }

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
      navigateToPage(resolved.slug, { homePageSlug, transition: 'fade' });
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
