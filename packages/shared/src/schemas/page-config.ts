import { z } from 'zod';
import { COMPONENT_TYPES, PAGE_CONFIG_VERSION, MAX_NESTING_DEPTH } from '../constants';
import { blockStyleSchema } from './block-style';
import { navigationActionSchema, DEFAULT_NAVIGATION_ACTION } from './navigation';

export type BlockNode = {
  id: string;
  type: (typeof COMPONENT_TYPES)[number];
  props: Record<string, unknown>;
  style?: z.infer<typeof blockStyleSchema>;
  children?: BlockNode[];
  /** 0-based column index when nested under a Grid */
  column?: number;
};

export const blockNodeSchema: z.ZodType<BlockNode> = z.lazy(() =>
  z.object({
    id: z.string().uuid(),
    type: z.enum(COMPONENT_TYPES),
    props: z.record(z.unknown()),
    style: blockStyleSchema.optional(),
    children: z.array(blockNodeSchema).optional(),
    column: z.number().int().min(0).max(3).optional(),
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
  /** Reserved for Phase 3 page-level data sources */
  dataSources: z.array(z.unknown()).optional(),
  /** Reserved for Phase 4 extensions */
  extensions: z.record(z.unknown()).optional(),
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
  /** @deprecated use action instead */
  url: z.string().optional(),
  action: navigationActionSchema.default(DEFAULT_NAVIGATION_ACTION),
});

export const gridPropsSchema = z.object({
  columns: z.number().min(1).max(4).default(2),
  gap: z.number().min(0).max(32).default(8),
});

export const spacerPropsSchema = z.object({
  height: z.number().min(4).max(200).default(16),
});

export const containerPropsSchema = z.object({
  padding: z.number().min(0).max(48).default(12),
  backgroundColor: z.string().default('transparent'),
  borderRadius: z.number().min(0).max(32).default(0),
});

export const swiperSlideSchema = z.object({
  id: z.string(),
  image: z.string(),
  title: z.string().optional(),
  action: navigationActionSchema.optional(),
});

export const swiperPropsSchema = z.object({
  slides: z
    .array(swiperSlideSchema)
    .default([
      {
        id: 'slide-1',
        image: 'https://via.placeholder.com/750x300/1677ff/ffffff?text=Slide+1',
        title: '轮播 1',
      },
      {
        id: 'slide-2',
        image: 'https://via.placeholder.com/750x300/52c41a/ffffff?text=Slide+2',
        title: '轮播 2',
      },
    ]),
  height: z.number().min(100).max(500).default(200),
  autoplay: z.boolean().default(true),
  interval: z.number().min(1000).max(10000).default(3000),
});

export const listItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  image: z.string().optional(),
  action: navigationActionSchema.optional(),
});

export const listPropsSchema = z.object({
  items: z
    .array(listItemSchema)
    .default([
      { id: 'item-1', title: '列表项 1', description: '描述文字' },
      { id: 'item-2', title: '列表项 2', description: '描述文字' },
    ]),
  showImage: z.boolean().default(false),
  showArrow: z.boolean().default(true),
});

export type TextProps = z.infer<typeof textPropsSchema>;
export type ImageProps = z.infer<typeof imagePropsSchema>;
export type BannerProps = z.infer<typeof bannerPropsSchema>;
export type ButtonProps = z.infer<typeof buttonPropsSchema>;
export type GridProps = z.infer<typeof gridPropsSchema>;
export type SpacerProps = z.infer<typeof spacerPropsSchema>;
export type ContainerProps = z.infer<typeof containerPropsSchema>;
export type SwiperProps = z.infer<typeof swiperPropsSchema>;
export type SwiperSlide = z.infer<typeof swiperSlideSchema>;
export type ListProps = z.infer<typeof listPropsSchema>;
export type ListItem = z.infer<typeof listItemSchema>;

export function createEmptyPageConfig(title = '新页面'): PageConfig {
  return {
    version: PAGE_CONFIG_VERSION,
    meta: { title, backgroundColor: '#f5f5f5' },
    blocks: [],
  };
}

export function getMaxDepth(blocks: BlockNode[], depth = 1): number {
  if (!blocks.length) return depth - 1;
  return Math.max(
    ...blocks.map((block) =>
      block.children?.length ? getMaxDepth(block.children, depth + 1) : depth
    )
  );
}

export class PageConfigValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PageConfigValidationError';
  }
}

export function validatePageConfig(data: unknown): PageConfig {
  const config = pageConfigSchema.parse(data);
  const depth = getMaxDepth(config.blocks);
  if (depth > MAX_NESTING_DEPTH) {
    throw new PageConfigValidationError(
      `Block nesting depth ${depth} exceeds maximum ${MAX_NESTING_DEPTH}`
    );
  }
  return config;
}
