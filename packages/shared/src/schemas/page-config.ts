import { z } from 'zod';
import { COMPONENT_TYPES, PAGE_CONFIG_VERSION } from '../constants';

export const blockStyleSchema = z.record(
  z.union([z.string(), z.number()])
);

export type BlockNode = {
  id: string;
  type: (typeof COMPONENT_TYPES)[number];
  props: Record<string, unknown>;
  style?: Record<string, string | number>;
  children?: BlockNode[];
};

export const blockNodeSchema: z.ZodType<BlockNode> = z.lazy(() =>
  z.object({
    id: z.string().uuid(),
    type: z.enum(COMPONENT_TYPES),
    props: z.record(z.unknown()),
    style: blockStyleSchema.optional(),
    children: z.array(blockNodeSchema).optional(),
  })
);

export const pageMetaSchema = z.object({
  title: z.string().min(1).max(100),
  backgroundColor: z.string().optional(),
});

export const pageConfigSchema = z.object({
  version: z.literal(PAGE_CONFIG_VERSION),
  meta: pageMetaSchema,
  blocks: z.array(blockNodeSchema),
});

export type PageConfig = z.infer<typeof pageConfigSchema>;
export type PageMeta = z.infer<typeof pageMetaSchema>;

export const textPropsSchema = z.object({
  content: z.string().default('文本内容'),
  fontSize: z.number().min(12).max(48).default(16),
  color: z.string().default('#333333'),
  align: z.enum(['left', 'center', 'right']).default('left'),
  bold: z.boolean().default(false),
});

export const imagePropsSchema = z.object({
  src: z.string().url().or(z.string().startsWith('/')),
  alt: z.string().default(''),
  mode: z.enum(['scaleToFill', 'aspectFit', 'aspectFill', 'widthFix']).default('widthFix'),
  height: z.number().min(50).max(800).default(200),
});

export const bannerPropsSchema = z.object({
  title: z.string().default('Banner 标题'),
  subtitle: z.string().default('副标题描述'),
  backgroundColor: z.string().default('#1677ff'),
  textColor: z.string().default('#ffffff'),
  height: z.number().min(80).max(400).default(160),
});

export const buttonPropsSchema = z.object({
  text: z.string().default('按钮'),
  type: z.enum(['primary', 'default', 'success', 'warning']).default('primary'),
  size: z.enum(['small', 'normal', 'large']).default('normal'),
  block: z.boolean().default(false),
  url: z.string().optional(),
});

export const gridPropsSchema = z.object({
  columns: z.number().min(1).max(4).default(2),
  gap: z.number().min(0).max(32).default(8),
});

export const spacerPropsSchema = z.object({
  height: z.number().min(4).max(200).default(16),
});

export type TextProps = z.infer<typeof textPropsSchema>;
export type ImageProps = z.infer<typeof imagePropsSchema>;
export type BannerProps = z.infer<typeof bannerPropsSchema>;
export type ButtonProps = z.infer<typeof buttonPropsSchema>;
export type GridProps = z.infer<typeof gridPropsSchema>;
export type SpacerProps = z.infer<typeof spacerPropsSchema>;

export function createEmptyPageConfig(title = '新页面'): PageConfig {
  return {
    version: PAGE_CONFIG_VERSION,
    meta: { title, backgroundColor: '#f5f5f5' },
    blocks: [],
  };
}

export function validatePageConfig(data: unknown): PageConfig {
  return pageConfigSchema.parse(data);
}

export function getMaxDepth(blocks: BlockNode[], depth = 1): number {
  if (!blocks.length) return depth - 1;
  return Math.max(
    ...blocks.map((block) =>
      block.children?.length
        ? getMaxDepth(block.children, depth + 1)
        : depth
    )
  );
}
