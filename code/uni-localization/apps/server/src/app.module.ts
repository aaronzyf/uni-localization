import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { DatabaseModule } from './infrastructure/database/database.module';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { ProjectModule } from './modules/projects/project.module';
import { TranslationModule } from './modules/translations/translation.module';

@Module({
  imports: [ConfigModule, DatabaseModule, HealthModule, AuthModule, ProjectModule, TranslationModule],
})
export class AppModule {}
