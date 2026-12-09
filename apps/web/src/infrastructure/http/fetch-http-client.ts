import type { z } from 'zod';
import type { HttpClient } from './http-client.port';

/** 基于 fetch 的实现；响应体先用 schema 校验，再交给调用方。 */
export class FetchHttpClient implements HttpClient {
  public async get<TSchema extends z.ZodType>(url: string, schema: TSchema): Promise<z.infer<TSchema>> {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const payload: unknown = await response.json();
    return schema.parse(payload);
  }
}
