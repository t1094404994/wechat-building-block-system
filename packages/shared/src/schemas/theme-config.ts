import { z } from 'zod';
import { THEME_CONFIG_VERSION } from '../constants';

export const themeTokensSchema = z.object({
  primaryColor: z.string().default('#1677ff'),
  successColor: z.string().default('#52c41a'),
  warningColor: z.string().default('#faad14'),
  textColor: z.string().default('#333333'),
  textColorSecondary: z.string().default('#999999'),
  backgroundColor: z.string().default('#f5f5f5'),
  borderRadius: z.number().min(0).max(50).default(4),
  fontSizeBase: z.number().min(10).max(24).default(14),
});

export type ThemeTokens = z.infer<typeof themeTokensSchema>;

export const themeConfigSchema = z.object({
  version: z.literal(THEME_CONFIG_VERSION),
  tokens: themeTokensSchema,
  /** Reserved for Phase 3+ custom token groups */
  extensions: z.record(z.unknown()).optional(),
});

export type ThemeConfig = z.infer<typeof themeConfigSchema>;

export function createDefaultThemeConfig(): ThemeConfig {
  return {
    version: THEME_CONFIG_VERSION,
    tokens: themeTokensSchema.parse({}),
  };
}

export function validateThemeConfig(data: unknown): ThemeConfig {
  return themeConfigSchema.parse(data);
}

/** Parse theme config; fall back to defaults when stored JSON is invalid/empty. */
export function parseThemeConfigOrDefault(data: unknown): ThemeConfig {
  const result = themeConfigSchema.safeParse(data);
  return result.success ? result.data : createDefaultThemeConfig();
}

/** Convert theme tokens to CSS custom properties for runtime injection */
export function themeTokensToCssVars(tokens: ThemeTokens): Record<string, string> {
  return {
    '--theme-primary': tokens.primaryColor,
    '--theme-success': tokens.successColor,
    '--theme-warning': tokens.warningColor,
    '--theme-text': tokens.textColor,
    '--theme-text-secondary': tokens.textColorSecondary,
    '--theme-bg': tokens.backgroundColor,
    '--theme-radius': `${tokens.borderRadius}px`,
    '--theme-font-size': `${tokens.fontSizeBase}px`,
  };
}
