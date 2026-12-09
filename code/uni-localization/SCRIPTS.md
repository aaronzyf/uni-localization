# 脚本说明

本文件说明本 workspace 中每个脚本的用途。所有命令都在 `code/uni-localization/` 下执行。

## workspace 根脚本

| 脚本 | 用途 |
| --- | --- |
| `yarn typecheck` | 依次对 shared、server、web 运行 TypeScript 类型检查，不产出文件。 |
| `yarn build` | 依次构建 shared、server、web；shared 先产出可被另外两端消费的类型与代码。 |
| `yarn verify` | 运行统一验证入口：严格类型检查与生产构建。 |
| `yarn dev:server` | 以 watch 模式启动 NestJS 后端，默认监听 `http://localhost:3000/health`。 |
| `yarn dev:web` | 启动 Vite 开发服务器，默认监听 `http://localhost:5173`。 |
| `yarn db:seed` | 幂等导入语言字典；按稳定语言码 upsert，语言 UUID 由数据库生成。 |

## 共享契约包 `@uni-localization/shared`

| 脚本 | 用途 |
| --- | --- |
| `yarn workspace @uni-localization/shared build` | 编译共享类型、枚举、Zod 契约到 `dist/`。 |
| `yarn workspace @uni-localization/shared typecheck` | 只做类型检查，不产出文件。 |

## 后端 `@uni-localization/server`

| 脚本 | 用途 |
| --- | --- |
| `yarn workspace @uni-localization/server dev` | watch 模式启动后端。 |
| `yarn workspace @uni-localization/server build` | 通过 Nest CLI 编译后端到 `dist/`。 |
| `yarn workspace @uni-localization/server typecheck` | 只做类型检查，不产出文件。 |
| `yarn workspace @uni-localization/server prisma:generate` | 按需拉取 Prisma 7 CLI 并生成 Prisma Client；CLI 不列入项目依赖。 |
| `yarn workspace @uni-localization/server prisma:seed` | 执行语言字典 seed；也可由 Prisma migration seed 配置自动调用。 |

## 前端 `@uni-localization/web`

| 脚本 | 用途 |
| --- | --- |
| `yarn workspace @uni-localization/web dev` | 启动 Vite 开发服务器。 |
| `yarn workspace @uni-localization/web build` | 先类型检查，再产出生产构建到 `dist/`。 |
| `yarn workspace @uni-localization/web typecheck` | 只做类型检查，不产出文件。 |
| `yarn workspace @uni-localization/web preview` | 本地预览生产构建产物。 |
