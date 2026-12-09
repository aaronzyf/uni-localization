# Work Log

## 2026-12-09

- Updated the development standards skill to the latest revision and applied its new directory convention.
- Moved the workspace from the repository root into `code/uni-localization/`, with `docs/` and `assets/` kept at the repository root.
- Kept Git rename history and preserved all internal relative paths; dependency directories were moved with the workspace.
- Added human-readable requirements, a script reference at the code root, and a structured AI project context document.
- Added a diagram of the target flow at a high level and listed business details still needing confirmation.
- Added the second Design System example page (data display) and a tabbed entry for the two examples.
- Verified both examples in light and dark themes at 1440 and 1024 widths with real screenshots; no overflow or misalignment found.
- Added a Vite-generated business component index so adding a component no longer requires editing a handwritten registry.
- Moved the authored product requirements document (v0.3 PRD) from the session workspace into the project docs directory and linked it from the documentation index.
- Created `docs/implementation-checklist.md` from `docs/uni-localization-新产品开发需求文档.md`, with M0 marked complete, Design System explicitly skipped per user instruction, and M2-M5 decomposed into executable tasks.
- Verified the current workspace with `yarn typecheck` and `yarn build`; both completed successfully. The build reports environment warnings for the installed Node/Vite version and bundle size, but no build failure.
- Updated the local development, frontend, backend, testing, and deployment skills from the latest `aaronzyf/development-standards` repository revision.
- Started M2.1: replaced TypeScript enums with `as const` value sets, added shared project contracts, added the core Prisma domain schema with UUID identifiers and audit relationships, and added the single `yarn verify` entry point.
- Validated the Prisma schema and generated Prisma Client with the installed Node 26 runtime; the project default Node 22.9 runtime cannot run Prisma 7.10.1 because of its minimum Node 22.12 requirement and an ESM compatibility error.
- Implemented the first M2 project APIs: authenticated project creation, member-scoped paginated listing, resource-level reads, and transactional creation of `dev`/`test`/`prod` environments.
- Added a global API exception filter with stable error codes/request IDs and schema validation for token payloads at the authentication boundary.
- Extended M2 project management with owner/maintainer protected project edits and soft deletion, plus resource-authorized environment CRUD.
- Added project category CRUD with server-side role checks, pagination, shared machine-name validation, unique-conflict mapping, and non-empty deletion protection.
- Added language dictionary APIs, project language enable/disable with source-language protection, and independent per-language progress aggregation.
- Synchronized the latest local `typescript-fullstack-skills` revision `73f77af`; the main and backend skills now require stable error codes, typed parameters, a single error catalog, client-side text resolution, and separate business-error/defect roots.
- Added the shared error catalog and server `BusinessError`, `DefectError`, and `assertInvariant` primitives. The API filter now logs codes and parameters, returns 4xx business errors without server-rendered text, and returns generic 500 defect responses with request IDs. Migrated implemented auth, project, category, language, and translation errors to the new protocol.
- Fixed the initial Prisma migration to include `TranslationKey.sourceContent`, regenerated Prisma Client with Node 26, and verified `yarn verify` before committing the foundation milestone.
- Used the project-local Nest CLI with the explicit local schematics collection to generate the `projects`, `project`, `category`, and `language` module/resource skeletons. Moved the existing implementations into resource directories, kept `projects` as the aggregate module, and removed the old flat controller/service files. The default CLI lookup failed under the Yarn node-modules layout because `@nestjs/schematics` was nested under `@nestjs/cli`; the local symlink used for generation is ignored runtime state and is not part of the repository.
- Added an idempotent language dictionary seed with 184 stable ISO language codes, bilingual display names, native names, and RTL flags. Prisma uses `prisma/seed/languages.mjs` after migrations, while the workspace exposes `yarn db:seed`; UUIDs remain database-generated and are independent of import order.
