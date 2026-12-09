import { Controller, Get } from '@nestjs/common';
import { Contracts } from '@uni-localization/shared';
import { HealthService } from './health.service';

@Controller()
export class HealthController {
  public constructor(private readonly healthService: HealthService) {}

  @Get('health')
  public getHealth(): Contracts.HealthResponse {
    return this.healthService.getStatus();
  }
}
