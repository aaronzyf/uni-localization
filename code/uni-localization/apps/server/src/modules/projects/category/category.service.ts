import { Injectable } from '@nestjs/common';
import { Contracts, Enums, Types } from '@uni-localization/shared';
import { PrismaDatabaseService } from '../../../infrastructure/database/prisma-database.service';
import type { AuthPrincipal } from '../../auth/auth.types';
import { BusinessError } from '../../../http/errors';

/** 分类服务负责项目范围内的分类 CRUD 和资源级授权。 */
@Injectable()
export class CategoryService {
  public constructor(private readonly database: PrismaDatabaseService) {}

  /** 分页列出当前主体可访问项目的分类。 */
  public async list(principal: AuthPrincipal, projectId: string, query: Types.PageQueryInput & { search?: string }): Promise<Types.PageData<Contracts.Category>> {
    await this.requireRole(principal, projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer, Enums.ProjectRole.Developer, Enums.ProjectRole.Translator, Enums.ProjectRole.Reviewer, Enums.ProjectRole.Guest]);
    const where = {
      projectId,
      ...(query.search === undefined || query.search.length === 0 ? {} : { name: { contains: query.search, mode: 'insensitive' as const } }),
    };
    const [rows, total] = await Promise.all([
      this.database.prisma.category.findMany({ where, orderBy: { machineName: 'asc' }, skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
      this.database.prisma.category.count({ where }),
    ]);
    return { items: rows.map((row) => this.toCategory(row)), total };
  }

  /** 创建分类并校验当前主体的项目写权限。 */
  public async create(principal: AuthPrincipal, projectId: string, input: Contracts.CreateCategoryInput): Promise<Contracts.Category> {
    await this.requireRole(principal, projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer, Enums.ProjectRole.Developer]);
    try {
      const row = await this.database.prisma.category.create({ data: { projectId, name: input.name, machineName: input.machineName } });
      return this.toCategory(row);
    } catch (error) {
      if (this.isUniqueConstraintError(error)) throw new BusinessError('conflict', { resource: 'category' });
      throw error;
    }
  }

  /** 修改分类展示名称，机器名保持不可变。 */
  public async update(principal: AuthPrincipal, id: string, input: Contracts.UpdateCategoryInput): Promise<Contracts.Category> {
    const row = await this.database.prisma.category.findUnique({ where: { id } });
    if (row === null) throw new BusinessError('not_found', { resource: 'category' });
    await this.requireRole(principal, row.projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer, Enums.ProjectRole.Developer]);
    const updated = await this.database.prisma.category.update({ where: { id }, data: { name: input.name } });
    return this.toCategory(updated);
  }

  /** 删除空分类；存在 Key 时拒绝删除。 */
  public async remove(principal: AuthPrincipal, id: string): Promise<{ success: true }> {
    const row = await this.database.prisma.category.findUnique({ where: { id }, include: { _count: { select: { keys: true } } } });
    if (row === null) throw new BusinessError('not_found', { resource: 'category' });
    await this.requireRole(principal, row.projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer, Enums.ProjectRole.Developer]);
    if (row._count.keys > 0) throw new BusinessError('conflict', { resource: 'category' });
    await this.database.prisma.category.delete({ where: { id } });
    return { success: true };
  }

  /** 校验主体对项目的成员角色，默认拒绝。 */
  private async requireRole(principal: AuthPrincipal, projectId: string, roles: readonly Enums.ProjectRole[]): Promise<void> {
    if (principal.globalRole === Enums.GlobalRole.Admin) return;
    const membership = await this.database.prisma.projectMember.findUnique({ where: { projectId_userId: { projectId, userId: principal.userId } } });
    if (membership === null || !roles.includes(membership.role as Enums.ProjectRole)) throw new BusinessError('forbidden', { resource: 'project' });
  }

  /** 映射数据库分类结构为公开结构。 */
  private toCategory(row: { id: string; projectId: string; name: string; machineName: string }): Contracts.Category {
    return { id: row.id, projectId: row.projectId, name: row.name, machineName: row.machineName };
  }

  /** 识别 Prisma 唯一约束错误而不吞掉其他数据库异常。 */
  private isUniqueConstraintError(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
  }
}
