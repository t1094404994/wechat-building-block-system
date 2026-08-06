import Taro from '@tarojs/taro';
import type { NavigationAction } from '@repo/shared';
import { navigationActionFromLegacyUrl } from '@repo/shared';

export function executeNavigationAction(
  action: NavigationAction | undefined,
  legacyUrl?: string
) {
  const resolved = action?.type && action.type !== 'none'
    ? action
    : navigationActionFromLegacyUrl(legacyUrl);

  switch (resolved.type) {
    case 'page':
      if (resolved.slug === 'home') {
        Taro.switchTab({ url: '/pages/index/index' }).catch(() => {
          Taro.navigateTo({ url: `/pages/dynamic/index?slug=${resolved.slug}` });
        });
      } else {
        Taro.navigateTo({ url: `/pages/dynamic/index?slug=${resolved.slug}` });
      }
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
