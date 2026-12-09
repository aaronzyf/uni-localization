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
}
