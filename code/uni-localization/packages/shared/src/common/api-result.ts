import { z } from 'zod';

/** 接口错误结构。可选字段保持只读，避免外部数据被意外修改。 */
export interface ApiError {
  code: string;
  message: string;
  details?: Readonly<Record<string, string>>;
}

/** 前后端统一的响应信封。 */
export interface ApiEnvelope<TData> {
  data: TData;
  error: ApiError | null;
  requestId: string;
}

/** API 错误码的单一来源，响应层和前端提示都从此集合派生。 */
export const ApiErrorCode = {
  ValidationFailed: 'validation_failed',
  Unauthorized: 'unauthorized',
  Forbidden: 'forbidden',
  NotFound: 'not_found',
  Conflict: 'conflict',
  Internal: 'internal_error',
} as const;
export type ApiErrorCode = (typeof ApiErrorCode)[keyof typeof ApiErrorCode];

/** 从信封类型推导数据类型，不重复声明字段类型。 */
export type ApiEnvelopeData<TEnvelope extends ApiEnvelope<unknown>> = TEnvelope['data'];

export interface PageQuery {
  page: number;
  pageSize: number;
}

/** 分页查询参数契约，拒绝无限制拉取数据。 */
export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type PageQueryInput = z.infer<typeof pageQuerySchema>;

/** 列表数据结构通过泛型复用，不为每种资源重复定义。 */
export interface PageData<TItem> {
  items: readonly TItem[];
  total: number;
}

export const requestIdSchema = z.string().uuid();
