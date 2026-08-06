import { z } from 'zod';

/** Common block-level CSS-like styles editable in the builder */
export const blockStyleSchema = z.object({
  marginTop: z.number().min(0).max(100).optional(),
  marginBottom: z.number().min(0).max(100).optional(),
  marginLeft: z.number().min(0).max(100).optional(),
  marginRight: z.number().min(0).max(100).optional(),
  paddingTop: z.number().min(0).max(100).optional(),
  paddingBottom: z.number().min(0).max(100).optional(),
  paddingLeft: z.number().min(0).max(100).optional(),
  paddingRight: z.number().min(0).max(100).optional(),
  borderRadius: z.number().min(0).max(50).optional(),
  backgroundColor: z.string().optional(),
});

export type BlockStyle = z.infer<typeof blockStyleSchema>;

export const BLOCK_STYLE_FIELD_KEYS = [
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'paddingTop',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'borderRadius',
  'backgroundColor',
] as const;

export type BlockStyleFieldKey = (typeof BLOCK_STYLE_FIELD_KEYS)[number];

export function blockStyleToCss(style?: BlockStyle): Record<string, string | number> {
  if (!style) return {};
  const css: Record<string, string | number> = {};
  if (style.marginTop != null) css.marginTop = style.marginTop;
  if (style.marginBottom != null) css.marginBottom = style.marginBottom;
  if (style.marginLeft != null) css.marginLeft = style.marginLeft;
  if (style.marginRight != null) css.marginRight = style.marginRight;
  if (style.paddingTop != null) css.paddingTop = style.paddingTop;
  if (style.paddingBottom != null) css.paddingBottom = style.paddingBottom;
  if (style.paddingLeft != null) css.paddingLeft = style.paddingLeft;
  if (style.paddingRight != null) css.paddingRight = style.paddingRight;
  if (style.borderRadius != null) css.borderRadius = style.borderRadius;
  if (style.backgroundColor) css.backgroundColor = style.backgroundColor;
  return css;
}
