import { Global, Module } from '@nestjs/common';
import { ConfigService } from './config.service';
import { ENV_PROVIDER } from './env.tokens';
import { ProcessEnvProvider } from './env.provider';

@Global()
@Module({
  providers: [{ provide: ENV_PROVIDER, useClass: ProcessEnvProvider }, ConfigService],
  exports: [ConfigService],
})
export class ConfigModule {}
