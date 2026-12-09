import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { ProjectController } from './project.controller';
import { ProjectService } from './project.service';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { LanguageController } from './language.controller';
import { LanguageService } from './language.service';

/** 项目模块，依赖认证主体和数据库基础设施。 */
@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [ProjectController, CategoryController, LanguageController],
  providers: [ProjectService, CategoryService, LanguageService],
})
export class ProjectModule {}
