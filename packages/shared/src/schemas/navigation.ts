import { z } from 'zod';

/** Navigation action — extensible for Phase 3 event chains */
export const navigationActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('none') }),
  z.object({ type: z.literal('page'), slug: z.string().min(1) }),
  z.object({ type: z.literal('url'), url: z.string().url() }),
  z.object({ type: z.literal('phone'), phone: z.string().min(1) }),
]);

export type NavigationAction = z.infer<typeof navigationActionSchema>;

export const DEFAULT_NAVIGATION_ACTION: NavigationAction = { type: 'none' };

export function navigationActionFromLegacyUrl(url?: string): NavigationAction {
  if (!url) return DEFAULT_NAVIGATION_ACTION;
  if (url.startsWith('tel:')) return { type: 'phone', phone: url.replace('tel:', '') };
  if (url.startsWith('http://') || url.startsWith('https://')) return { type: 'url', url };
  const slug = url.replace(/^\//, '').replace(/^pages\/dynamic\/index\?slug=/, '');
  return { type: 'page', slug: slug || 'home' };
}
