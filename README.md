# uni-localization

面向开发者的多语言数据管理平台。开发者可以在统一界面中维护项目、语言与翻译条目。当前仓库只包含基础框架，尚未包含业务功能。

## 技术栈

- 包管理：pnpm workspace
- 语言：TypeScript（严格模式）
- 后端：NestJS + Prisma + Zod，分层单体，接口隔离基础设施
- 前端：Vite + React + Ant Design，纯客户端渲染
- 共享契约：`packages/shared`，前后端共用类型与 Zod schema

## 目录结构

```text
apps/
  server/   后端服务（配置层 / 基础设施层 / 服务层 / 控制器层）
  web/      前端应用（Design System 示例 / Provider 组合 / 抽象层）
packages/
  shared/   前后端共享类型、枚举、契约与 schema
```

## 本地开发

```bash
pnpm install
pnpm typecheck
pnpm build

# 启动后端（默认 http://localhost:3000/health）
pnpm dev:server

# 启动前端（默认 http://localhost:5173）
pnpm dev:web
```

后端环境变量示例见 `apps/server/.env.example`。数据库当前使用 PostgreSQL 的 Prisma provider，仅作为默认起点，可在 `apps/server/prisma/schema.prisma` 中调整。

## 当前状态

- 已完成：workspace、严格类型配置、共享契约、后端分层骨架、前端 Design System 示例与明暗主题。
- 待确认：Design System 示例页确认后再设计完整界面；数据库类型、CORS/鉴权等中间件尚未接入。
- 尚未实现：项目/语言/翻译条目等业务功能。
