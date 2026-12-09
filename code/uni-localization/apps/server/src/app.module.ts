import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { DatabaseModule } from './infrastructure/database/database.module';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { TranslationModule } from './modules/translations/translation.module';

@Module({
  imports: [ConfigModule, DatabaseModule, HealthModule, AuthModule, ProjectsModule, TranslationModule],
})
export class AppModule {}
