import { z } from 'zod';

/** API 错误目录；只描述协议元数据，不包含用户文案或翻译。 */
export const ErrorCatalog = {
  validation_failed: { status: 400, parameterNames: ['issues'] as const },
  unauthorized: { status: 401, parameterNames: [] as const },
  forbidden: { status: 403, parameterNames: ['resource'] as const },
  not_found: { status: 404, parameterNames: ['resource'] as const },
  conflict: { status: 409, parameterNames: ['resource'] as const },
} as const;

export type BusinessErrorCode = keyof typeof ErrorCatalog;

/** 每个业务错误码对应的参数结构；参数用于客户端从语言包解析文案。 */
export type BusinessErrorParameters = {
  validation_failed: { issues: readonly string[] };
  unauthorized: Record<string, never>;
  forbidden: { resource: string };
  not_found: { resource: string };
  conflict: { resource: string };
};

export type ErrorParameters = BusinessErrorParameters[BusinessErrorCode] | Readonly<Record<string, string | number | boolean | readonly string[]>>;

/** 缺陷错误使用此协议码，但不登记在业务错误目录，也不由客户端翻译。 */
export const DefectErrorCode = 'internal_error' as const;

/** 接口错误结构；服务端只发送稳定码和类型化参数，不发送渲染后的文案。 */
export interface ApiError {
  code: string;
  params: ErrorParameters;
}

/** 前后端统一的响应信封。 */
export interface ApiEnvelope<TData> {
  data: TData;
  error: ApiError | null;
  requestId: string;
}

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
