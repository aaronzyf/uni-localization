import type { z } from 'zod';

/** 网络请求能力抽象：UI 与业务代码不直接依赖具体请求库。 */
export interface HttpClient {
  get<TSchema extends z.ZodType>(url: string, schema: TSchema): Promise<z.infer<TSchema>>;
}
