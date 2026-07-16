import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { createEmptyPageConfig } from '@repo/shared';
import { encrypt } from '../src/lib/crypto';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash,
      name: 'Super Admin',
      role: 'SUPER_ADMIN',
    },
  });

  const tenant = await prisma.tenant.upsert({
    where: { slug: 'demo' },
    update: {},
    create: {
      name: 'Demo Tenant',
      slug: 'demo',
      wechatAppId: 'wx_demo_app_id',
      wechatAppSecret: encrypt('demo_app_secret'),
    },
  });

  const tenantAdminHash = await bcrypt.hash('tenant123', 10);
  await prisma.user.upsert({
    where: { email: 'tenant@example.com' },
    update: {},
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
      type: 'Banner',
      props: {
        title: '欢迎使用积木系统',
        subtitle: '拖拽搭建你的小程序页面',
        backgroundColor: '#1677ff',
        textColor: '#ffffff',
        height: 160,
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
  ];

  await prisma.page.upsert({
    where: {
      tenantId_slug: { tenantId: tenant.id, slug: 'home' },
    },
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

  console.log('Seed completed');
  console.log('Super Admin: admin@example.com / admin123');
  console.log('Tenant Admin: tenant@example.com / tenant123');
  console.log('Demo AppID: wx_demo_app_id');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
