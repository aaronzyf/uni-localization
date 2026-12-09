import { Injectable } from '@nestjs/common';
import { Contracts, Enums, Types } from '@uni-localization/shared';
import { PrismaDatabaseService } from '../../infrastructure/database/prisma-database.service';
import type { AuthPrincipal } from '../auth/auth.types';
import { BusinessError } from '../../http/errors';

/** 翻译服务负责 Key、译文版本和当前生效指针的事务操作。 */
@Injectable()
export class TranslationService {
  public constructor(private readonly database: PrismaDatabaseService) {}

  /** 创建翻译 Key，并确保分类属于当前主体可编辑的项目。 */
  public async createKey(principal: AuthPrincipal, input: Contracts.CreateTranslationKeyInput): Promise<Contracts.TranslationKey> {
    const category = await this.database.prisma.category.findUnique({ where: { id: input.categoryId } });
    if (category === null) throw new BusinessError('not_found', { resource: 'category' });
    await this.requireRole(principal, category.projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer, Enums.ProjectRole.Developer]);
    try {
      const key = await this.database.prisma.translationKey.create({ data: input });
      return this.toKey(key);
    } catch (error) {
      if (this.isUniqueConstraintError(error)) throw new BusinessError('conflict', { resource: 'translation-key' });
      throw error;
    }
  }

  /** 分页读取分类下的翻译 Key。 */
  public async listKeys(principal: AuthPrincipal, categoryId: string, query: Types.PageQueryInput & { search?: string }): Promise<Types.PageData<Contracts.TranslationKey>> {
    const category = await this.database.prisma.category.findUnique({ where: { id: categoryId } });
    if (category === null) throw new BusinessError('not_found', { resource: 'category' });
    await this.requireRole(principal, category.projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer, Enums.ProjectRole.Developer, Enums.ProjectRole.Translator, Enums.ProjectRole.Reviewer, Enums.ProjectRole.Guest]);
    const where = { categoryId, ...(query.search === undefined || query.search.length === 0 ? {} : { key: { contains: query.search, mode: 'insensitive' as const } }) };
    const [rows, total] = await Promise.all([
      this.database.prisma.translationKey.findMany({ where, orderBy: { key: 'asc' }, skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
      this.database.prisma.translationKey.count({ where }),
    ]);
    return { items: rows.map((row) => this.toKey(row)), total };
  }

  /** 保存新译文版本；版本号和当前指针变更在同一事务内完成。 */
  public async saveTranslation(principal: AuthPrincipal, input: Contracts.SaveTranslationInput): Promise<Contracts.TranslationVersion> {
    const key = await this.database.prisma.translationKey.findUnique({ where: { id: input.translationKeyId }, include: { category: { include: { project: true } } } });
    if (key === null) throw new BusinessError('not_found', { resource: 'translation-key' });
    await this.requireRole(principal, key.category.projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer, Enums.ProjectRole.Developer, Enums.ProjectRole.Translator]);
    const targetLanguage = await this.database.prisma.projectLanguage.findUnique({ where: { projectId_languageId: { projectId: key.category.projectId, languageId: input.languageId } } });
    if (targetLanguage === null) throw new BusinessError('conflict', { resource: 'project-language' });
    if (key.icuEnabled && !this.hasMatchingPlaceholders(key.sourceContent, input.content)) throw new BusinessError('conflict', { resource: 'translation-placeholders' });
    const version = await this.database.prisma.$transaction(async (transaction) => {
      const last = await transaction.translationVersion.findFirst({ where: { translationKeyId: input.translationKeyId, languageId: input.languageId }, orderBy: { version: 'desc' }, select: { version: true } });
      const nextVersion = (last?.version ?? 0) + 1;
      const status = key.category.project.reviewRequired ? 'draft' : 'active';
      const created = await transaction.translationVersion.create({ data: { translationKeyId: input.translationKeyId, languageId: input.languageId, version: nextVersion, source: input.source === 'llm' ? 'llm' : 'human', status, content: input.content, createdById: principal.userId } });
      if (status === 'active') await transaction.currentTranslation.upsert({ where: { translationKeyId_languageId: { translationKeyId: input.translationKeyId, languageId: input.languageId } }, create: { translationKeyId: input.translationKeyId, languageId: input.languageId, versionId: created.id }, update: { versionId: created.id } });
      return created;
    });
    return this.toVersion(version);
  }

  /** 校验主体对项目的成员角色，默认拒绝。 */
  private async requireRole(principal: AuthPrincipal, projectId: string, roles: readonly Enums.ProjectRole[]): Promise<void> {
    if (principal.globalRole === Enums.GlobalRole.Admin) return;
    const membership = await this.database.prisma.projectMember.findUnique({ where: { projectId_userId: { projectId, userId: principal.userId } } });
    if (membership === null || !roles.includes(membership.role as Enums.ProjectRole)) throw new BusinessError('forbidden', { resource: 'project' });
  }

  /** 以参数名集合比较基础 ICU 占位符。 */
  private hasMatchingPlaceholders(source: string, target: string): boolean {
    const extract = (text: string): readonly string[] => [...text.matchAll(/\{([a-zA-Z_][\w]*)/g)].map((match) => match[1] ?? '').filter((value) => value.length > 0).sort();
    return JSON.stringify(extract(source)) === JSON.stringify(extract(target));
  }

  /** 映射翻译 Key 读模型。 */
  private toKey(row: { id: string; categoryId: string; key: string; sourceContent: string; contextText: string; icuEnabled: boolean }): Contracts.TranslationKey {
    return { id: row.id, categoryId: row.categoryId, key: row.key, sourceContent: row.sourceContent, contextText: row.contextText, icuEnabled: row.icuEnabled };
  }

  /** 映射译文版本读模型。 */
  private toVersion(row: { id: string; translationKeyId: string; languageId: string; version: number; source: string; status: string; content: string }): Contracts.TranslationVersion {
    return { id: row.id, translationKeyId: row.translationKeyId, languageId: row.languageId, version: row.version, source: row.source, status: row.status, content: row.content };
  }

  /** 识别 Prisma 唯一约束错误。 */
  private isUniqueConstraintError(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
  }
}
