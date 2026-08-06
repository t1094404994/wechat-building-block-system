import type { z } from 'zod';
import type { ComponentType } from '../constants';
import {
  bannerPropsSchema,
  buttonPropsSchema,
  containerPropsSchema,
  gridPropsSchema,
  imagePropsSchema,
  listPropsSchema,
  spacerPropsSchema,
  swiperPropsSchema,
  textPropsSchema,
} from '../schemas/page-config';

export type PropFieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'color'
  | 'select'
  | 'url'
  | 'json'
  | 'pageSlug';

export interface PropFieldMeta {
  key: string;
  label: string;
  type: PropFieldType;
  options?: { label: string; value: string | number | boolean }[];
  min?: number;
  max?: number;
  helperText?: string;
}

export interface ComponentDefinition {
  type: ComponentType;
  label: string;
  icon: string;
  category: 'basic' | 'layout' | 'media' | 'business';
  defaultProps: Record<string, unknown>;
  propSchema: z.ZodObject<z.ZodRawShape>;
  propFields: PropFieldMeta[];
  allowChildren?: boolean;
}

export const componentRegistry: ComponentDefinition[] = [
  {
    type: 'Text',
    label: '文本',
    icon: 'TextFields',
    category: 'basic',
    defaultProps: textPropsSchema.parse({}),
    propSchema: textPropsSchema,
    propFields: [
      { key: 'content', label: '内容', type: 'string' },
      { key: 'fontSize', label: '字号', type: 'number', min: 12, max: 48 },
      { key: 'color', label: '颜色', type: 'color' },
      {
        key: 'align',
        label: '对齐',
        type: 'select',
        options: [
          { label: '左', value: 'left' },
          { label: '中', value: 'center' },
          { label: '右', value: 'right' },
        ],
      },
      { key: 'bold', label: '加粗', type: 'boolean' },
    ],
  },
  {
    type: 'Image',
    label: '图片',
    icon: 'Image',
    category: 'media',
    defaultProps: imagePropsSchema.parse({
      src: 'https://via.placeholder.com/400x200',
    }),
    propSchema: imagePropsSchema,
    propFields: [
      { key: 'src', label: '图片地址', type: 'url' },
      { key: 'alt', label: '替代文本', type: 'string' },
      {
        key: 'mode',
        label: '缩放模式',
        type: 'select',
        options: [
          { label: '缩放填充', value: 'scaleToFill' },
          { label: '保持比例', value: 'aspectFit' },
          { label: '裁剪填充', value: 'aspectFill' },
          { label: '固定宽度', value: 'widthFix' },
        ],
      },
      { key: 'height', label: '高度', type: 'number', min: 50, max: 800 },
    ],
  },
  {
    type: 'Banner',
    label: 'Banner',
    icon: 'ViewCarousel',
    category: 'basic',
    defaultProps: bannerPropsSchema.parse({}),
    propSchema: bannerPropsSchema,
    propFields: [
      { key: 'title', label: '标题', type: 'string' },
      { key: 'subtitle', label: '副标题', type: 'string' },
      { key: 'backgroundColor', label: '背景色', type: 'color' },
      { key: 'textColor', label: '文字色', type: 'color' },
      { key: 'height', label: '高度', type: 'number', min: 80, max: 400 },
    ],
  },
  {
    type: 'Button',
    label: '按钮',
    icon: 'SmartButton',
    category: 'basic',
    defaultProps: buttonPropsSchema.parse({}),
    propSchema: buttonPropsSchema,
    propFields: [
      { key: 'text', label: '文字', type: 'string' },
      {
        key: 'type',
        label: '类型',
        type: 'select',
        options: [
          { label: '主要', value: 'primary' },
          { label: '默认', value: 'default' },
          { label: '成功', value: 'success' },
          { label: '警告', value: 'warning' },
        ],
      },
      {
        key: 'size',
        label: '尺寸',
        type: 'select',
        options: [
          { label: '小', value: 'small' },
          { label: '中', value: 'normal' },
          { label: '大', value: 'large' },
        ],
      },
      { key: 'block', label: '块级', type: 'boolean' },
      {
        key: 'action',
        label: '跳转动作',
        type: 'json',
        helperText: '{"type":"page","slug":"home"} | {"type":"url","url":"https://..."} | {"type":"phone","phone":"10086"} | {"type":"none"}',
      },
    ],
  },
  {
    type: 'Grid',
    label: '栅格',
    icon: 'GridView',
    category: 'layout',
    defaultProps: gridPropsSchema.parse({}),
    propSchema: gridPropsSchema,
    propFields: [
      { key: 'columns', label: '列数', type: 'number', min: 1, max: 4 },
      { key: 'gap', label: '间距', type: 'number', min: 0, max: 32 },
    ],
    allowChildren: true,
  },
  {
    type: 'Container',
    label: '容器',
    icon: 'CropSquare',
    category: 'layout',
    defaultProps: containerPropsSchema.parse({}),
    propSchema: containerPropsSchema,
    propFields: [
      { key: 'padding', label: '内边距', type: 'number', min: 0, max: 48 },
      { key: 'backgroundColor', label: '背景色', type: 'color' },
      { key: 'borderRadius', label: '圆角', type: 'number', min: 0, max: 32 },
    ],
    allowChildren: true,
  },
  {
    type: 'Spacer',
    label: '间距',
    icon: 'Height',
    category: 'layout',
    defaultProps: spacerPropsSchema.parse({}),
    propSchema: spacerPropsSchema,
    propFields: [
      { key: 'height', label: '高度', type: 'number', min: 4, max: 200 },
    ],
  },
  {
    type: 'Swiper',
    label: '轮播',
    icon: 'Swipe',
    category: 'media',
    defaultProps: swiperPropsSchema.parse({}),
    propSchema: swiperPropsSchema,
    propFields: [
      {
        key: 'slides',
        label: '轮播项',
        type: 'json',
        helperText: '[{"id":"s1","image":"url","title":"标题","action":{"type":"page","slug":"home"}}]',
      },
      { key: 'height', label: '高度', type: 'number', min: 100, max: 500 },
      { key: 'autoplay', label: '自动播放', type: 'boolean' },
      { key: 'interval', label: '间隔(ms)', type: 'number', min: 1000, max: 10000 },
    ],
  },
  {
    type: 'List',
    label: '列表',
    icon: 'List',
    category: 'business',
    defaultProps: listPropsSchema.parse({}),
    propSchema: listPropsSchema,
    propFields: [
      {
        key: 'items',
        label: '列表项',
        type: 'json',
        helperText: '[{"id":"i1","title":"标题","description":"描述","image":"url","action":{"type":"page","slug":"home"}}]',
      },
      { key: 'showImage', label: '显示图片', type: 'boolean' },
      { key: 'showArrow', label: '显示箭头', type: 'boolean' },
    ],
  },
];

export function getComponentDefinition(type: ComponentType): ComponentDefinition | undefined {
  return componentRegistry.find((c) => c.type === type);
}

export function createBlockFromType(type: ComponentType, id: string) {
  const def = getComponentDefinition(type);
  if (!def) throw new Error(`Unknown component type: ${type}`);
  return {
    id,
    type,
    props: { ...def.defaultProps },
    children: def.allowChildren ? [] : undefined,
  };
}
