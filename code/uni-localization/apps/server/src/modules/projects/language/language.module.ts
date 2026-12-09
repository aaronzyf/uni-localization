import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../../infrastructure/database/database.module';
import { AuthModule } from '../../auth/auth.module';
import { LanguageController } from './language.controller';
import { LanguageService } from './language.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [LanguageController],
  providers: [LanguageService],
})
export class LanguageModule {}
