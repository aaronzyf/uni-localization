import { Contracts } from '@uni-localization/shared';
import { httpClient } from '../infrastructure/http';

/** 前端 API 统一以分组入口暴露，调用方不直接使用底层请求实现。 */
export namespace RestApi {
  export namespace Health {
    export function get(): Promise<Contracts.HealthResponse> {
      return httpClient.get(Contracts.Health.path, Contracts.Health.responseSchema);
    }
  }
}
