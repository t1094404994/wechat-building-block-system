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
│   ├── schemas/         # PageConfig, AppConfig, ThemeConfig, BlockStyle, Navigation
│   └── utils/           # block-tree 树操作工具
├── back-end/            # Express API + Prisma
├── admin-front-end/     # 管理后台（拖拽搭建 + 预览）
└── wechat-front-end/    # Taro 小程序（JSON 配置渲染）
```

## 核心流程

1. **SUPER_ADMIN** 创建租户并绑定微信小程序 AppID
2. **租户管理员** 在管理后台拖拽搭建页面，配置应用设置/主题，保存草稿并发布
3. **小程序** 启动时拉取 `GET /api/v1/wechat/config/app` 获取 AppConfig + ThemeConfig
4. **小程序** 按 slug 请求 `GET /api/v1/wechat/config/pages/:slug` 获取已发布页面配置
5. **BlockRenderer** 根据 `blocks[]` 递归渲染组件

## 功能概览

### Phase 1 — 搭建器增强
- Grid / Container 嵌套拖拽编辑
- 图层树面板
- 撤销 / 重做（Ctrl+Z / Ctrl+Shift+Z）
- 复制组件、块级样式编辑
- 素材库上传与选图（MongoDB GridFS 存储）
- 版本历史与一键回滚
- 取消发布

### Phase 2 — 应用级配置
- AppConfig：首页 slug、导航栏、TabBar
- ThemeConfig：租户主题 Token（主色、字号、圆角等）
- 新组件：Swiper（轮播）、Container（容器）、List（列表）
- 统一 NavigationAction：页面跳转 / 外链 / 电话

### 扩展预留（Phase 3/4）
- `PageConfig.dataSources` / `AppConfig.dataSources` — 动态数据源
- `*.extensions` — 插件扩展字段
- `NavigationAction` — 可扩展为事件链

## 组件库

| 类型 | 分类 | 支持子组件 |
|------|------|-----------|
| Text | 基础 | 否 |
| Image | 媒体 | 否 |
| Banner | 基础 | 否 |
| Button | 基础 | 否 |
| Grid | 布局 | 是 |
| Container | 布局 | 是 |
| Spacer | 布局 | 否 |
| Swiper | 媒体 | 否 |
| List | 业务 | 否 |

## API 概览

### 认证与租户
- `POST /api/v1/auth/login` — 登录
- `GET /api/v1/tenants` — 租户列表

### 页面
- `GET/POST/PATCH/DELETE /api/v1/pages` — 页面 CRUD
- `POST /api/v1/pages/:id/publish` — 发布
- `POST /api/v1/pages/:id/unpublish` — 取消发布
- `GET /api/v1/pages/:id/versions` — 版本列表
- `POST /api/v1/pages/:id/restore/:versionId` — 回滚版本

### 应用与主题
- `GET/PATCH /api/v1/app-config` — 应用配置
- `POST /api/v1/app-config/publish` — 发布应用配置
- `GET/PATCH /api/v1/theme` — 主题配置
- `POST /api/v1/theme/publish` — 发布主题

### 素材（MongoDB GridFS）
- `GET/POST /api/v1/assets` — 素材列表 / 上传（文件存入 MongoDB GridFS）
- `GET /api/v1/assets/:id/file` — 公开读取素材文件
- `DELETE /api/v1/assets/:id` — 删除素材（同时删除 GridFS 文件）

### 小程序公开接口
- `GET /api/v1/wechat/config/app` — AppConfig + ThemeConfig（Header: `X-Wechat-AppId`）
- `GET /api/v1/wechat/config/pages/:slug` — 页面配置

### 预览
- `GET /api/v1/preview/pages/:slug?mode=draft|published` — 管理后台预览

## 环境变量

参见 [`.env.example`](.env.example)

新增：
- `MONGODB_URI` — MongoDB 连接串（素材 GridFS 存储）
- `MONGODB_DB` — MongoDB 数据库名（默认 `wbs`）
- `PUBLIC_BASE_URL` — 素材 API URL 前缀

## 注意事项

- 不要全局安装 Taro CLI，使用 `pnpm exec taro` 或项目 scripts
- 每个租户独立小程序包，构建时设置 `TARO_APP_WECHAT_APP_ID`
- H5 预览与真机/weapp 可能存在样式差异，发布前请在微信开发者工具验证
- 数据库迁移：`pnpm db:migrate` 会应用 `20260806100000_phase1_phase2` 迁移
