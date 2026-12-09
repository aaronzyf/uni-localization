/** 健康检查状态集合。 */
export const ServiceStatus = {
  Ok: 'ok',
  Degraded: 'degraded',
} as const;
export type ServiceStatus = (typeof ServiceStatus)[keyof typeof ServiceStatus];

/** 前端主题模式集合。 */
export const ThemeMode = {
  Light: 'light',
  Dark: 'dark',
} as const;
export type ThemeMode = (typeof ThemeMode)[keyof typeof ThemeMode];

/** 管理界面当前支持的语言集合。 */
export const LocaleCode = {
  ZhCN: 'zh-CN',
} as const;
export type LocaleCode = (typeof LocaleCode)[keyof typeof LocaleCode];

/** 全局实例角色集合。 */
export const GlobalRole = {
  Admin: 'admin',
} as const;
export type GlobalRole = (typeof GlobalRole)[keyof typeof GlobalRole];

/** 项目成员角色集合。 */
export const ProjectRole = {
  Owner: 'owner',
  Maintainer: 'maintainer',
  Developer: 'developer',
  Translator: 'translator',
  Reviewer: 'reviewer',
  Guest: 'guest',
} as const;
export type ProjectRole = (typeof ProjectRole)[keyof typeof ProjectRole];

/** 译文来源集合。 */
export const TranslationSource = {
  Llm: 'llm',
  Human: 'human',
  HumanReview: 'human-review',
} as const;
export type TranslationSource = (typeof TranslationSource)[keyof typeof TranslationSource];

/** 译文工作流状态集合。 */
export const TranslationStatus = {
  Draft: 'draft',
  Review: 'review',
  Active: 'active',
  Rejected: 'rejected',
} as const;
export type TranslationStatus = (typeof TranslationStatus)[keyof typeof TranslationStatus];

/** 批量任务格式集合。 */
export const BatchFormat = {
  Xliff: 'xliff',
  Csv: 'csv',
} as const;
export type BatchFormat = (typeof BatchFormat)[keyof typeof BatchFormat];

/** 批量任务状态集合。 */
export const BatchStatus = {
  Pending: 'pending',
  Processing: 'processing',
  Done: 'done',
  Failed: 'failed',
} as const;
export type BatchStatus = (typeof BatchStatus)[keyof typeof BatchStatus];
