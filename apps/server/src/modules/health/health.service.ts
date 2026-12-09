import { Injectable } from '@nestjs/common';
import { Contracts, Enums } from '@uni-localization/shared';

@Injectable()
export class HealthService {
  /** 框架级健康检查，不包含业务数据。 */
  public getStatus(): Contracts.HealthResponse {
    return {
      status: Enums.ServiceStatus.Ok,
      uptimeMs: Math.round(process.uptime() * 1000),
      timestamp: new Date().toISOString(),
      service: 'server',
    };
  }
}
