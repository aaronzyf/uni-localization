import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TranslationController } from './translation.controller';
import { TranslationService } from './translation.service';

/** 翻译模块。 */
@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [TranslationController],
  providers: [TranslationService],
})
export class TranslationModule {}
