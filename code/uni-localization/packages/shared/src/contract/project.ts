import { z } from 'zod';
import { ProjectRole } from '../enums';

/** 项目 slug 的共享校验规则，避免前后端出现不同约束。 */
export const projectSlugSchema = z
  .string()
  .trim()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug 只能包含小写字母、数字和连字符');

/** 新建项目请求契约。 */
export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: projectSlugSchema,
  description: z.string().trim().max(2000).default(''),
  sourceLanguageId: z.string().uuid(),
});

/** 项目编辑请求契约；slug 创建后不可修改。 */
export const updateProjectSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(2000).optional(),
  sourceLanguageId: z.string().uuid().optional(),
});

/** 发布环境创建请求契约。 */
export const createEnvironmentSchema = z.object({
  name: z.string().trim().min(1).max(80),
  code: z.string().trim().min(2).max(40).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
});

/** 发布环境编辑请求契约。 */
export const updateEnvironmentSchema = createEnvironmentSchema.partial();

/** 项目成员角色契约。 */
export const projectRoleSchema = z.enum([
  ProjectRole.Owner,
  ProjectRole.Maintainer,
  ProjectRole.Developer,
  ProjectRole.Translator,
  ProjectRole.Reviewer,
  ProjectRole.Guest,
]);

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type ProjectRoleInput = z.infer<typeof projectRoleSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type CreateEnvironmentInput = z.infer<typeof createEnvironmentSchema>;
export type UpdateEnvironmentInput = z.infer<typeof updateEnvironmentSchema>;

/** 项目列表项返回结构。 */
export const projectListItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: projectSlugSchema,
  description: z.string(),
  sourceLanguageId: z.string().uuid(),
  reviewRequired: z.boolean(),
  updatedAt: z.string().datetime(),
});

export type ProjectListItem = z.infer<typeof projectListItemSchema>;

/** 环境公共返回结构。 */
export const environmentSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  name: z.string(),
  code: z.string(),
  currentVersionId: z.string().uuid().nullable(),
});

export type Environment = z.infer<typeof environmentSchema>;

/** 分类创建请求契约。 */
export const createCategorySchema = z.object({
  name: z.string().trim().min(1).max(120),
  machineName: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:[-_.][a-z0-9]+)*$/),
});

/** 分类编辑请求契约。机器名创建后保持稳定。 */
export const updateCategorySchema = z.object({
  name: z.string().trim().min(1).max(120),
});

/** 分类列表公共结构。 */
export const categorySchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  name: z.string(),
  machineName: z.string(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type Category = z.infer<typeof categorySchema>;

/** 新建翻译 Key 请求契约。 */
export const createTranslationKeySchema = z.object({
  categoryId: z.string().uuid(),
  key: z.string().trim().min(1).max(255),
  sourceContent: z.string().min(1).max(10000),
  contextText: z.string().max(4000).default(''),
  icuEnabled: z.boolean().default(false),
});

/** 保存译文版本请求契约。 */
export const saveTranslationSchema = z.object({
  translationKeyId: z.string().uuid(),
  languageId: z.string().uuid(),
  content: z.string().min(1).max(10000),
  source: z.enum(['llm', 'human']).default('human'),
});

/** 翻译 Key 列表公共结构。 */
export const translationKeySchema = z.object({
  id: z.string().uuid(),
  categoryId: z.string().uuid(),
  key: z.string(),
  sourceContent: z.string(),
  contextText: z.string(),
  icuEnabled: z.boolean(),
});

/** 译文版本公共结构。 */
export const translationVersionSchema = z.object({
  id: z.string().uuid(),
  translationKeyId: z.string().uuid(),
  languageId: z.string().uuid(),
  version: z.number().int().positive(),
  source: z.string(),
  status: z.string(),
  content: z.string(),
});

export type CreateTranslationKeyInput = z.infer<typeof createTranslationKeySchema>;
export type SaveTranslationInput = z.infer<typeof saveTranslationSchema>;
export type TranslationKey = z.infer<typeof translationKeySchema>;
export type TranslationVersion = z.infer<typeof translationVersionSchema>;

/** 语言字典公共结构。 */
export const languageSchema = z.object({
  id: z.string().uuid(),
  code: z.string().min(2),
  name: z.string(),
  englishName: z.string(),
  nativeName: z.string(),
  rtl: z.boolean(),
});

/** 项目语言启用操作契约。 */
export const projectLanguageToggleSchema = z.object({ enabled: z.boolean() });

/** 单语言项目进度结构。 */
export const languageProgressSchema = z.object({
  languageId: z.string().uuid(),
  languageCode: z.string(),
  total: z.number().int().nonnegative(),
  translated: z.number().int().nonnegative(),
  percentage: z.number().min(0).max(100),
});

export type Language = z.infer<typeof languageSchema>;
export type ProjectLanguageToggleInput = z.infer<typeof projectLanguageToggleSchema>;
export type LanguageProgress = z.infer<typeof languageProgressSchema>;
