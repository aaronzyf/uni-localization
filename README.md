# uni-localization

面向开发者的多语言文案管理平台，提供项目、语言、分类、译文版本、审校和语言包发布能力。

## 目录

- `code/uni-localization/`：Yarn workspace，包含 Web、Server 和 shared 包。
- `docs/`：需求、实施清单、架构记录和工作日志。
- `assets/`：项目素材。

## 开发

在 `code/uni-localization/` 下执行：

```bash
yarn install
yarn verify
yarn db:seed
yarn dev:server
yarn dev:web
```

`yarn verify` 是本地和 CI 共用的验证入口，当前包含严格类型检查和生产构建。脚本用途见 [`code/uni-localization/SCRIPTS.md`](code/uni-localization/SCRIPTS.md)。

后端 API 错误只返回稳定错误码和类型化参数；客户端根据错误码从自己的语言包解析文案。预期业务错误返回 4xx，程序缺陷返回通用 500 响应和 request ID，内部原因只写结构化服务端日志。

NestJS 后端按领域聚合和资源模块组织代码。项目领域位于 `apps/server/src/modules/projects/`，其中 `project/`、`category/`、`language/` 各自包含 module、controller 和 service。

首次初始化数据库后运行 `yarn db:seed` 导入语言字典。脚本按稳定语言码幂等更新，语言 ID 由数据库生成，不依赖导入顺序。

## 需求和进度

- [产品需求文档](docs/uni-localization-新产品开发需求文档.md)
- [实施任务清单](docs/implementation-checklist.md)
- [项目说明](docs/project-overview.md)
- [工作日志](docs/work-log.md)

Design System 按用户要求跳过，不作为业务 UI 的前置门禁。
