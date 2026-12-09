import { Module } from '@nestjs/common';
import { ProjectModule } from './project/project.module';
import { CategoryModule } from './category/category.module';
import { LanguageModule } from './language/language.module';

/** 项目领域聚合模块，按资源导入独立的 Nest feature modules。 */
@Module({
  imports: [ProjectModule, CategoryModule, LanguageModule],
})
export class ProjectsModule {}
