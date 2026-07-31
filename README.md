# 微信小程序模块化配置组件框架系统

多租户积木化页面搭建系统：管理后台拖拽配置页面，微信小程序通过 JSON 配置动态渲染模块化组件。

## 技术栈

| 模块     | 技术                                                |
| -------- | --------------------------------------------------- |
| 共享类型 | TypeScript + Zod (`packages/shared`)                |
| 管理后台 | pnpm + React + Vite + SWC + MUI + dnd-kit           |
| 后端     | pnpm + Node + Express + Prisma + PostgreSQL + Redis |
| 小程序   | Taro 4 + NutUI + React                              |

## 快速开始

### 1. 安装依赖

```bash
pnpm install
pnpm build:shared
```

### 2. 启动数据库

```bash
pnpm docker:up
cp .env.example back-end/.env
```

### 3. 初始化数据库

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

### 4. 启动开发服务

```bash
# 并行启动后端 + 管理后台 + 小程序 H5 预览
pnpm dev

# 或分别启动
pnpm dev:backend    # http://localhost:3000
pnpm dev:admin      # http://localhost:5173
pnpm dev:wechat-h5  # http://localhost:10086
pnpm dev:weapp      # 微信小程序开发者工具
```

## 演示账号

| 角色       | 邮箱               | 密码      |
| ---------- | ------------------ | --------- |
| 超级管理员 | admin@example.com  | admin123  |
| 租户管理员 | tenant@example.com | tenant123 |

演示租户 AppID: `wx_demo_app_id`

## 项目结构

```
├── packages/shared/     # 三端共享类型、Zod Schema、组件注册表
├── back-end/            # Express API + Prisma
├── admin-front-end/     # 管理后台（拖拽搭建 + 预览）
└── wechat-front-end/    # Taro 小程序（JSON 配置渲染）
```

## 核心流程

1. **SUPER_ADMIN** 创建租户并绑定微信小程序 AppID
2. **租户管理员** 在管理后台拖拽搭建页面，保存草稿并发布
3. **小程序** 启动时携带 AppID 请求 `GET /api/v1/wechat/config/pages/:slug` 获取已发布配置
4. **BlockRenderer** 根据 `blocks[]` 递归渲染 Text / Image / Banner / Button / Grid / Spacer 等组件

## API 概览

- `POST /api/v1/auth/login` — 登录
- `GET /api/v1/tenants` — 租户列表
- `GET/POST/PATCH/DELETE /api/v1/pages` — 页面 CRUD
- `POST /api/v1/pages/:id/publish` — 发布页面
- `GET /api/v1/components/registry` — 组件注册表
- `GET /api/v1/wechat/config/pages/:slug` — 小程序公开配置（Header: `X-Wechat-AppId`）
- `GET /api/v1/preview/pages/:slug` — 管理后台预览（JWT + mode=draft|published）

## 环境变量

参见 [`.env.example`](.env.example)

## 注意事项

- 不要全局安装 Taro CLI，使用 `pnpm exec taro` 或项目 scripts
- 每个租户独立小程序包，构建时设置 `TARO_APP_WECHAT_APP_ID`
- H5 预览与真机/weapp 可能存在样式差异，发布前请在微信开发者工具验证
