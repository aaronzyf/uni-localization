import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from './config/config.service';
import { ApiExceptionFilter } from './http/api-exception.filter';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  app.useGlobalFilters(new ApiExceptionFilter());
  app.enableCors({ origin: [...config.corsOrigins], credentials: true });
  await app.listen(config.port);
}

void bootstrap();
