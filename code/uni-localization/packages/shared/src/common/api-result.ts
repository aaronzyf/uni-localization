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

/** 从信封类型推导数据类型，不重复声明字段类型。 */
export type ApiEnvelopeData<TEnvelope extends ApiEnvelope<unknown>> = TEnvelope['data'];

export interface PageQuery {
  page: number;
  pageSize: number;
}

/** 列表数据结构通过泛型复用，不为每种资源重复定义。 */
export interface PageData<TItem> {
  items: readonly TItem[];
  total: number;
}

export const requestIdSchema = z.string().uuid();
