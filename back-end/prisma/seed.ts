import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import {
  createEmptyPageConfig,
  createDefaultAppConfig,
  createDefaultThemeConfig,
} from '@repo/shared';
import { encrypt } from '../src/lib/crypto';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash,
      name: 'Super Admin',
      role: 'SUPER_ADMIN',
    },
  });

  const defaultAppConfig = createDefaultAppConfig();
  defaultAppConfig.window.navigationBarTitleText = 'Demo 小程序';
  defaultAppConfig.tabBar = {
    enabled: true,
    color: '#999999',
    selectedColor: '#1677ff',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    transition: 'fade',
    transitionDuration: 280,
    list: [
      { text: '首页', pageSlug: 'home' },
      { text: '关于', pageSlug: 'about' },
    ],
  };

  const defaultTheme = createDefaultThemeConfig();

  const tenant = await prisma.tenant.upsert({
    where: { slug: 'demo' },
    update: {
      appConfig: defaultAppConfig,
      publishedAppConfig: defaultAppConfig,
      themeConfig: defaultTheme,
      publishedThemeConfig: defaultTheme,
    },
    create: {
      name: 'Demo Tenant',
      slug: 'demo',
      wechatAppId: 'wx_demo_app_id',
      wechatAppSecret: encrypt('demo_app_secret'),
      appConfig: defaultAppConfig,
      publishedAppConfig: defaultAppConfig,
      themeConfig: defaultTheme,
      publishedThemeConfig: defaultTheme,
    },
  });

  const tenantAdminHash = await bcrypt.hash('tenant123', 10);
  await prisma.user.upsert({
    where: { email: 'tenant@example.com' },
    update: {
      role: 'TENANT_ADMIN',
      tenantId: tenant.id,
      passwordHash: tenantAdminHash,
    },
    create: {
      email: 'tenant@example.com',
      passwordHash: tenantAdminHash,
      name: 'Tenant Admin',
      role: 'TENANT_ADMIN',
      tenantId: tenant.id,
    },
  });

  const homeConfig = createEmptyPageConfig('首页');
  homeConfig.blocks = [
    {
      id: '00000000-0000-4000-8000-000000000001',
      type: 'Swiper',
      props: {
        slides: [
          {
            id: 's1',
            image: 'https://via.placeholder.com/750x300/1677ff/ffffff?text=Welcome',
            title: '欢迎使用积木系统',
          },
          {
            id: 's2',
            image: 'https://via.placeholder.com/750x300/52c41a/ffffff?text=Build',
            title: '拖拽搭建你的小程序',
          },
        ],
        height: 200,
        autoplay: true,
        interval: 3000,
      },
    },
    {
      id: '00000000-0000-4000-8000-000000000002',
      type: 'Text',
      props: {
        content: '这是通过 JSON 配置渲染的模块化页面',
        fontSize: 16,
        color: '#333333',
        align: 'center',
        bold: false,
      },
    },
    {
      id: '00000000-0000-4000-8000-000000000003',
      type: 'List',
      props: {
        items: [
          { id: 'i1', title: '功能介绍', description: '模块化组件自由组合' },
          { id: 'i2', title: '关于我们', description: '了解更多', action: { type: 'page', slug: 'about' } },
        ],
        showImage: false,
        showArrow: true,
      },
    },
  ];

  const aboutConfig = createEmptyPageConfig('关于');
  aboutConfig.blocks = [
    {
      id: '00000000-0000-4000-8000-000000000010',
      type: 'Banner',
      props: {
        title: '关于我们',
        subtitle: '积木化小程序搭建平台',
        backgroundColor: '#1677ff',
        textColor: '#ffffff',
        height: 160,
      },
    },
    {
      id: '00000000-0000-4000-8000-000000000011',
      type: 'Text',
      props: {
        content: '通过可视化拖拽，快速搭建微信小程序页面。',
        fontSize: 16,
        color: '#333333',
        align: 'left',
        bold: false,
      },
    },
  ];

  await prisma.page.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: 'home' } },
    update: {},
    create: {
      tenantId: tenant.id,
      slug: 'home',
      title: '首页',
      status: 'PUBLISHED',
      config: homeConfig,
      publishedConfig: homeConfig,
      publishedAt: new Date(),
    },
  });

  await prisma.page.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: 'about' } },
    update: {},
    create: {
      tenantId: tenant.id,
      slug: 'about',
      title: '关于',
      status: 'PUBLISHED',
      config: aboutConfig,
      publishedConfig: aboutConfig,
      publishedAt: new Date(),
    },
  });

  console.log('Seed completed');
  console.log('Super Admin: admin@example.com / admin123');
  console.log('Tenant Admin: tenant@example.com / tenant123');
  console.log('Demo AppID: wx_demo_app_id');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
