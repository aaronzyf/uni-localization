# uni-localization

面向开发者的多语言数据管理平台。开发者可以在统一界面中维护项目、语言与翻译条目。当前仓库只包含基础框架，尚未包含业务功能。

## 文档索引

- 新产品开发需求文档（PRD v0.3）：[uni-localization-新产品开发需求文档.md](uni-localization-新产品开发需求文档.md)
- 工程框架需求与待确认事项：[requirements.md](requirements.md)
- 脚本用途说明：[SCRIPTS.md](../code/uni-localization/SCRIPTS.md)
- 面向 AI 的结构化上下文：[project-context.json](ai/project-context.json)
- 工作日志：[work-log.md](work-log.md)

## 技术栈

- 包管理：Yarn workspaces
- 语言：TypeScript（严格模式）
- 后端：NestJS + Prisma + Zod，分层单体，接口隔离基础设施
- 前端：Vite + React + Ant Design，纯客户端渲染
- 共享契约：`packages/shared`，前后端共用类型与 Zod schema

## 顶层目录

```text
code/uni-localization/   代码 workspace（apps / packages / 根配置）
docs/                    项目文档与本工作日志
assets/                  素材与静态资源（当前为空）
```

workspace 内部：

```text
apps/
  server/   后端服务（配置层 / 基础设施层 / 服务层 / 控制器层）
  web/      前端应用（Design System 示例 / Provider 组合 / 抽象层）
packages/
  shared/   前后端共享类型、枚举、契约与 schema
```

## 本地开发

在 `code/uni-localization/` 下执行：

```bash
yarn install
yarn typecheck
yarn build

# 启动后端（默认 http://localhost:3000/health）
yarn dev:server

# 启动前端（默认 http://localhost:5173）
yarn dev:web
```

后端环境变量示例见 `code/uni-localization/apps/server/.env.example`。数据库当前使用 PostgreSQL 的 Prisma provider，仅作为默认起点，可在 `code/uni-localization/apps/server/prisma/schema.prisma` 中调整。Prisma 7 的连接串写在 `apps/server/prisma.config.ts`，并通过 `@prisma/adapter-pg` 驱动适配器注入 `PrismaClient`；CLI 不作为项目依赖安装，需要生成 client 或执行迁移时运行 `yarn workspace @uni-localization/server prisma:generate`（按需拉取 CLI）。

## 当前状态

- 已完成：workspace、严格类型配置、共享契约、后端分层骨架、两个前端 Design System 示例页与明暗主题。
- 待确认：Design System 示例页确认后再设计完整界面；数据库类型、CORS/鉴权等中间件尚未接入。
- 尚未实现：项目/语言/翻译条目等业务功能。
