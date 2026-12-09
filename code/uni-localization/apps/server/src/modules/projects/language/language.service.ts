import { Injectable } from '@nestjs/common';
import { Contracts, Enums } from '@uni-localization/shared';
import { PrismaDatabaseService } from '../../../infrastructure/database/prisma-database.service';
import type { AuthPrincipal } from '../../auth/auth.types';
import { BusinessError } from '../../../http/errors';

/** 语言服务负责语言字典、项目启用关系和独立进度统计。 */
@Injectable()
export class LanguageService {
  public constructor(private readonly database: PrismaDatabaseService) {}

  /** 返回系统语言字典。 */
  public async list(): Promise<readonly Contracts.Language[]> {
    const languages = await this.database.prisma.language.findMany({ orderBy: { code: 'asc' } });
    return languages.map((language) => this.toLanguage(language));
  }

  /** 返回项目启用语言及其逐语言进度。 */
  public async listProjectLanguages(principal: AuthPrincipal, projectId: string): Promise<readonly Contracts.LanguageProgress[]> {
    await this.requireRole(principal, projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer, Enums.ProjectRole.Developer, Enums.ProjectRole.Translator, Enums.ProjectRole.Reviewer, Enums.ProjectRole.Guest]);
    const enabled = await this.database.prisma.projectLanguage.findMany({ where: { projectId }, include: { language: true } });
    const totalKeys = await this.database.prisma.translationKey.count({ where: { category: { projectId } } });
    const translatedRows = await this.database.prisma.currentTranslation.groupBy({
      by: ['languageId'],
      where: { translationKey: { category: { projectId } } },
      _count: { _all: true },
    });
    const translatedByLanguage = new Map(translatedRows.map((row) => [row.languageId, row._count._all]));
    return enabled.map(({ language }) => {
      const translated = translatedByLanguage.get(language.id) ?? 0;
      return { languageId: language.id, languageCode: language.code, total: totalKeys, translated, percentage: totalKeys === 0 ? 0 : Math.round((translated / totalKeys) * 10000) / 100 };
    });
  }

  /** 启用或停用项目目标语言，源语言不可停用。 */
  public async toggleProjectLanguage(principal: AuthPrincipal, projectId: string, languageId: string, enabled: boolean): Promise<{ enabled: boolean }> {
    await this.requireRole(principal, projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer]);
    const project = await this.database.prisma.project.findUnique({ where: { id: projectId }, select: { sourceLanguageId: true, isDeleted: true } });
    if (project === null || project.isDeleted) throw new BusinessError('not_found', { resource: 'project' });
    if (project.sourceLanguageId === languageId && !enabled) throw new BusinessError('conflict', { resource: 'source-language' });
    const language = await this.database.prisma.language.findUnique({ where: { id: languageId } });
    if (language === null) throw new BusinessError('not_found', { resource: 'language' });
    if (enabled) {
      await this.database.prisma.projectLanguage.upsert({ where: { projectId_languageId: { projectId, languageId } }, create: { projectId, languageId }, update: {} });
    } else {
      try {
        await this.database.prisma.projectLanguage.delete({ where: { projectId_languageId: { projectId, languageId } } });
      } catch (error) {
        if (!this.isNotFoundError(error)) throw error;
      }
    }
    return { enabled };
  }

  /** 校验项目成员角色，默认拒绝。 */
  private async requireRole(principal: AuthPrincipal, projectId: string, roles: readonly Enums.ProjectRole[]): Promise<void> {
    if (principal.globalRole === Enums.GlobalRole.Admin) return;
    const membership = await this.database.prisma.projectMember.findUnique({ where: { projectId_userId: { projectId, userId: principal.userId } } });
    if (membership === null || !roles.includes(membership.role as Enums.ProjectRole)) throw new BusinessError('forbidden', { resource: 'project' });
  }

  /** 映射语言读模型。 */
  private toLanguage(language: { id: string; code: string; name: string; englishName: string; nativeName: string; rtl: boolean }): Contracts.Language {
    return { id: language.id, code: language.code, name: language.name, englishName: language.englishName, nativeName: language.nativeName, rtl: language.rtl };
  }

  /** 识别删除不存在关系时的 Prisma 错误。 */
  private isNotFoundError(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025';
  }
}
