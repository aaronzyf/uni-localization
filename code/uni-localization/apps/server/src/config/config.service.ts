import { Inject, Injectable } from '@nestjs/common';
import { ENV_PROVIDER } from './env.tokens';
import type { EnvProvider } from './env.provider';
import { envSchema, type Env } from './env.schema';

@Injectable()
export class ConfigService {
  private readonly env: Env;

  public constructor(@Inject(ENV_PROVIDER) provider: EnvProvider) {
    this.env = envSchema.parse({
      NODE_ENV: provider.get('NODE_ENV'),
      PORT: provider.get('PORT'),
      DATABASE_URL: provider.get('DATABASE_URL'),
      JWT_SECRET: provider.get('JWT_SECRET'),
      CORS_ORIGINS: provider.get('CORS_ORIGINS'),
    });
  }

  public get port(): number {
    return this.env.PORT;
  }

  public get nodeEnv(): Env['NODE_ENV'] {
    return this.env.NODE_ENV;
  }

  public get databaseUrl(): Env['DATABASE_URL'] {
    return this.env.DATABASE_URL;
  }

  /** 返回 JWT 签名密钥；生产环境必须通过密钥管理系统注入。 */
  public get jwtSecret(): Env['JWT_SECRET'] {
    return this.env.JWT_SECRET;
  }

  /** 返回逗号分隔的 CORS 白名单。 */
  public get corsOrigins(): readonly string[] {
    return this.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter((origin) => origin.length > 0);
  }
}
