import { Injectable } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { ConfigService } from '../../config/config.service';
import type { DatabasePort } from './database.port';

@Injectable()
export class PrismaDatabaseService implements DatabasePort {
  private readonly client: PrismaClient;
  private isConnected = false;

  public constructor(config: ConfigService) {
    const adapter = new PrismaPg(config.databaseUrl);
    this.client = new PrismaClient({ adapter });
  }

  public get connected(): boolean {
    return this.isConnected;
  }

  /** 提供基础设施层内部使用的 Prisma 客户端，业务层只能通过 repository 端口访问数据。 */
  public get prisma(): PrismaClient {
    return this.client;
  }

  /** 按需检查连接，启动阶段不主动访问数据库。 */
  public async checkConnection(): Promise<boolean> {
    await this.client.$connect();
    await this.client.$queryRaw`SELECT 1`;
    this.isConnected = true;
    return this.connected;
  }
}
