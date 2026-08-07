import { z } from 'zod';
import { APP_CONFIG_VERSION } from '../constants';

export const windowConfigSchema = z.object({
  navigationBarTitleText: z.string().default('小程序'),
  navigationBarBackgroundColor: z.string().default('#ffffff'),
  navigationBarTextStyle: z.enum(['black', 'white']).default('black'),
  backgroundColor: z.string().optional(),
  backgroundTextStyle: z.enum(['dark', 'light']).default('light'),
});

export type WindowConfig = z.infer<typeof windowConfigSchema>;

export const TAB_TRANSITION_TYPES = ['none', 'fade', 'slide', 'slide-up', 'zoom'] as const;
export type TabTransitionType = (typeof TAB_TRANSITION_TYPES)[number];

export const tabBarItemSchema = z.object({
  text: z.string().min(1).max(10),
  iconPath: z.string().optional(),
  selectedIconPath: z.string().optional(),
  pageSlug: z.string().min(1),
});

export type TabBarItem = z.infer<typeof tabBarItemSchema>;

export const tabBarConfigSchema = z.object({
  enabled: z.boolean().default(false),
  color: z.string().default('#999999'),
  selectedColor: z.string().default('#1677ff'),
  backgroundColor: z.string().default('#ffffff'),
  borderStyle: z.enum(['black', 'white']).default('black'),
  list: z.array(tabBarItemSchema).max(5).default([]),
  /** Tab 切换过渡动画 */
  transition: z.enum(TAB_TRANSITION_TYPES).default('fade'),
  /** 动画时长 (ms) */
  transitionDuration: z.number().min(100).max(1000).default(280),
});

export type TabBarConfig = z.infer<typeof tabBarConfigSchema>;

export const appConfigSchema = z.object({
  version: z.literal(APP_CONFIG_VERSION),
  homePageSlug: z.string().default('home'),
  window: windowConfigSchema,
  tabBar: tabBarConfigSchema,
  /** Reserved for Phase 3 data sources */
  dataSources: z.array(z.unknown()).optional(),
  /** Reserved for Phase 4 plugins */
  extensions: z.record(z.unknown()).optional(),
});

export type AppConfig = z.infer<typeof appConfigSchema>;

export function createDefaultAppConfig(): AppConfig {
  return {
    version: APP_CONFIG_VERSION,
    homePageSlug: 'home',
    window: windowConfigSchema.parse({}),
    tabBar: tabBarConfigSchema.parse({ enabled: false, list: [] }),
  };
}

export function validateAppConfig(data: unknown): AppConfig {
  return appConfigSchema.parse(data);
}

/** Parse app config; fall back to defaults when stored JSON is invalid/empty. */
export function parseAppConfigOrDefault(data: unknown): AppConfig {
  const result = appConfigSchema.safeParse(data);
  return result.success ? result.data : createDefaultAppConfig();
}
