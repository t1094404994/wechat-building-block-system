import type { BlockNode, PageConfig } from '../schemas/page-config';
import { PAGE_CONFIG_VERSION } from '../constants';

export interface PageTemplateMeta {
  id: string;
  name: string;
  description: string;
  category: 'basic' | 'business' | 'marketing';
  /** Suggested default slug */
  suggestedSlug: string;
  /** Suggested default title */
  suggestedTitle: string;
  previewColor: string;
}

export interface PageTemplate extends PageTemplateMeta {
  /** Factory so each create gets fresh block ids */
  build: (options?: { title?: string; backgroundColor?: string }) => PageConfig;
}

function uid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function page(
  title: string,
  blocks: BlockNode[],
  backgroundColor = '#f5f5f5'
): PageConfig {
  return {
    version: PAGE_CONFIG_VERSION,
    meta: { title, backgroundColor },
    blocks,
  };
}

export const pageTemplates: PageTemplate[] = [
  {
    id: 'blank',
    name: '空白页',
    description: '从零开始搭建',
    category: 'basic',
    suggestedSlug: 'page',
    suggestedTitle: '新页面',
    previewColor: '#e8e8e8',
    build: ({ title = '新页面', backgroundColor } = {}) => page(title, [], backgroundColor),
  },
  {
    id: 'home-showcase',
    name: '首页展示',
    description: '轮播 + 介绍文案 + 功能列表',
    category: 'basic',
    suggestedSlug: 'home',
    suggestedTitle: '首页',
    previewColor: '#1677ff',
    build: ({ title = '首页', backgroundColor = '#f5f5f5' } = {}) =>
      page(
        title,
        [
          {
            id: uid(),
            type: 'Swiper',
            props: {
              slides: [
                {
                  id: 's1',
                  image: 'https://via.placeholder.com/750x300/1677ff/ffffff?text=Welcome',
                  title: '欢迎光临',
                },
                {
                  id: 's2',
                  image: 'https://via.placeholder.com/750x300/52c41a/ffffff?text=Feature',
                  title: '核心能力',
                },
              ],
              height: 200,
              autoplay: true,
              interval: 3000,
            },
          },
          {
            id: uid(),
            type: 'Text',
            props: {
              content: '通过可视化搭建，快速上线小程序页面',
              fontSize: 16,
              color: '#333333',
              align: 'center',
              bold: false,
            },
          },
          {
            id: uid(),
            type: 'List',
            props: {
              items: [
                { id: 'i1', title: '模块化组件', description: '自由组合业务区块' },
                { id: 'i2', title: '实时预览', description: '所见即所得' },
                { id: 'i3', title: '一键发布', description: '草稿与线上分离' },
              ],
              showImage: false,
              showArrow: true,
            },
          },
        ],
        backgroundColor
      ),
  },
  {
    id: 'about',
    name: '关于我们',
    description: 'Banner + 介绍 + 行动按钮',
    category: 'basic',
    suggestedSlug: 'about',
    suggestedTitle: '关于我们',
    previewColor: '#722ed1',
    build: ({ title = '关于我们', backgroundColor = '#ffffff' } = {}) =>
      page(
        title,
        [
          {
            id: uid(),
            type: 'Banner',
            props: {
              title: '关于我们',
              subtitle: '用积木搭建你的小程序',
              backgroundColor: '#722ed1',
              textColor: '#ffffff',
              height: 160,
            },
          },
          {
            id: uid(),
            type: 'Text',
            props: {
              content:
                '我们致力于提供灵活的页面搭建能力，让运营与产品也能快速迭代小程序内容。',
              fontSize: 15,
              color: '#333333',
              align: 'left',
              bold: false,
            },
            style: { paddingLeft: 16, paddingRight: 16, paddingTop: 12 },
          },
          {
            id: uid(),
            type: 'Button',
            props: {
              text: '联系我们',
              type: 'primary',
              size: 'normal',
              block: true,
              action: { type: 'phone', phone: '10086' },
            },
          },
        ],
        backgroundColor
      ),
  },
  {
    id: 'product-grid',
    name: '产品橱窗',
    description: 'Banner + 双列栅格产品区 + 列表',
    category: 'business',
    suggestedSlug: 'products',
    suggestedTitle: '产品中心',
    previewColor: '#13c2c2',
    build: ({ title = '产品中心', backgroundColor = '#f5f5f5' } = {}) =>
      page(
        title,
        [
          {
            id: uid(),
            type: 'Banner',
            props: {
              title: '精选产品',
              subtitle: '发现适合你的方案',
              backgroundColor: '#13c2c2',
              textColor: '#ffffff',
              height: 140,
            },
          },
          {
            id: uid(),
            type: 'Grid',
            props: { columns: 2, gap: 8 },
            children: [
              {
                id: uid(),
                type: 'Image',
                column: 0,
                props: {
                  src: 'https://via.placeholder.com/300x200/1677ff/ffffff?text=A',
                  alt: '产品 A',
                  mode: 'aspectFill',
                  height: 120,
                },
              },
              {
                id: uid(),
                type: 'Image',
                column: 1,
                props: {
                  src: 'https://via.placeholder.com/300x200/52c41a/ffffff?text=B',
                  alt: '产品 B',
                  mode: 'aspectFill',
                  height: 120,
                },
              },
              {
                id: uid(),
                type: 'Text',
                column: 0,
                props: {
                  content: '产品 A',
                  fontSize: 14,
                  color: '#333',
                  align: 'center',
                  bold: true,
                },
              },
              {
                id: uid(),
                type: 'Text',
                column: 1,
                props: {
                  content: '产品 B',
                  fontSize: 14,
                  color: '#333',
                  align: 'center',
                  bold: true,
                },
              },
            ],
          },
          {
            id: uid(),
            type: 'List',
            props: {
              items: [
                { id: 'i1', title: '查看全部产品', description: '进入产品列表' },
                { id: 'i2', title: '预约咨询', description: '留下你的需求' },
              ],
              showImage: false,
              showArrow: true,
            },
          },
        ],
        backgroundColor
      ),
  },
  {
    id: 'contact',
    name: '联系咨询',
    description: '电话 / 地址入口页',
    category: 'business',
    suggestedSlug: 'contact',
    suggestedTitle: '联系我们',
    previewColor: '#fa8c16',
    build: ({ title = '联系我们', backgroundColor = '#ffffff' } = {}) =>
      page(
        title,
        [
          {
            id: uid(),
            type: 'Banner',
            props: {
              title: '联系我们',
              subtitle: '欢迎随时咨询',
              backgroundColor: '#fa8c16',
              textColor: '#ffffff',
              height: 140,
            },
          },
          {
            id: uid(),
            type: 'List',
            props: {
              items: [
                {
                  id: 'i1',
                  title: '客服热线',
                  description: '工作日 9:00-18:00',
                  action: { type: 'phone', phone: '10086' },
                },
                {
                  id: 'i2',
                  title: '官方网站',
                  description: '了解更多资讯',
                  action: { type: 'url', url: 'https://example.com' },
                },
                { id: 'i3', title: '公司地址', description: '请替换为实际地址' },
              ],
              showImage: false,
              showArrow: true,
            },
          },
          {
            id: uid(),
            type: 'Button',
            props: {
              text: '立即拨打',
              type: 'primary',
              size: 'large',
              block: true,
              action: { type: 'phone', phone: '10086' },
            },
          },
        ],
        backgroundColor
      ),
  },
  {
    id: 'landing',
    name: '活动落地页',
    description: '大 Banner + 卖点 + CTA',
    category: 'marketing',
    suggestedSlug: 'campaign',
    suggestedTitle: '限时活动',
    previewColor: '#eb2f96',
    build: ({ title = '限时活动', backgroundColor = '#fff7fb' } = {}) =>
      page(
        title,
        [
          {
            id: uid(),
            type: 'Banner',
            props: {
              title: '限时优惠进行中',
              subtitle: '现在下单立享专属权益',
              backgroundColor: '#eb2f96',
              textColor: '#ffffff',
              height: 180,
            },
          },
          {
            id: uid(),
            type: 'Text',
            props: {
              content: '三大亮点',
              fontSize: 18,
              color: '#333333',
              align: 'center',
              bold: true,
            },
          },
          {
            id: uid(),
            type: 'List',
            props: {
              items: [
                { id: 'i1', title: '极速搭建', description: '拖拽即可上线' },
                { id: 'i2', title: '主题可配', description: '品牌色一键同步' },
                { id: 'i3', title: '多端预览', description: 'H5 实时查看效果' },
              ],
              showImage: false,
              showArrow: false,
            },
          },
          {
            id: uid(),
            type: 'Spacer',
            props: { height: 16 },
          },
          {
            id: uid(),
            type: 'Button',
            props: {
              text: '立即报名',
              type: 'warning',
              size: 'large',
              block: true,
              action: { type: 'page', slug: 'contact' },
            },
          },
        ],
        backgroundColor
      ),
  },
  {
    id: 'news',
    name: '资讯列表',
    description: '标题区 + 图文列表',
    category: 'marketing',
    suggestedSlug: 'news',
    suggestedTitle: '最新资讯',
    previewColor: '#2f54eb',
    build: ({ title = '最新资讯', backgroundColor = '#f5f5f5' } = {}) =>
      page(
        title,
        [
          {
            id: uid(),
            type: 'Text',
            props: {
              content: '最新资讯',
              fontSize: 20,
              color: '#1f1f1f',
              align: 'left',
              bold: true,
            },
            style: { paddingLeft: 16, paddingTop: 16 },
          },
          {
            id: uid(),
            type: 'List',
            props: {
              items: [
                {
                  id: 'i1',
                  title: '产品更新说明',
                  description: '本周上线了 Tab 过渡与模板能力',
                  image: 'https://via.placeholder.com/80/1677ff/ffffff?text=1',
                },
                {
                  id: 'i2',
                  title: '运营最佳实践',
                  description: '如何用积木页提升转化',
                  image: 'https://via.placeholder.com/80/52c41a/ffffff?text=2',
                },
                {
                  id: 'i3',
                  title: '客户案例分享',
                  description: '三周完成小程序改版',
                  image: 'https://via.placeholder.com/80/faad14/ffffff?text=3',
                },
              ],
              showImage: true,
              showArrow: true,
            },
          },
        ],
        backgroundColor
      ),
  },
  {
    id: 'profile-menu',
    name: '个人中心',
    description: '顶部 Banner + 菜单入口',
    category: 'business',
    suggestedSlug: 'profile',
    suggestedTitle: '我的',
    previewColor: '#595959',
    build: ({ title = '我的', backgroundColor = '#f5f5f5' } = {}) =>
      page(
        title,
        [
          {
            id: uid(),
            type: 'Banner',
            props: {
              title: '你好，用户',
              subtitle: '管理你的账户与订单',
              backgroundColor: '#434343',
              textColor: '#ffffff',
              height: 140,
            },
          },
          {
            id: uid(),
            type: 'List',
            props: {
              items: [
                { id: 'i1', title: '我的订单', description: '查看历史订单' },
                { id: 'i2', title: '优惠券', description: '可用优惠' },
                { id: 'i3', title: '收货地址', description: '管理常用地址' },
                { id: 'i4', title: '设置', description: '账号与通知' },
              ],
              showImage: false,
              showArrow: true,
            },
          },
        ],
        backgroundColor
      ),
  },
];

export function getPageTemplate(id: string): PageTemplate | undefined {
  return pageTemplates.find((t) => t.id === id);
}

export function listPageTemplates(category?: PageTemplateMeta['category']): PageTemplate[] {
  if (!category) return pageTemplates;
  return pageTemplates.filter((t) => t.category === category);
}

export function buildPageFromTemplate(
  templateId: string,
  options?: { title?: string; backgroundColor?: string }
): PageConfig {
  const tpl = getPageTemplate(templateId) || getPageTemplate('blank')!;
  return tpl.build(options);
}
