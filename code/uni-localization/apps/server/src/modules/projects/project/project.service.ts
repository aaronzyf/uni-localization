import { Injectable } from '@nestjs/common';
import { Contracts, Enums, Types } from '@uni-localization/shared';
import { PrismaDatabaseService } from '../../../infrastructure/database/prisma-database.service';
import type { AuthPrincipal } from '../../auth/auth.types';
import { BusinessError } from '../../../http/errors';

const DEFAULT_ENVIRONMENTS = [
  { name: '开发', code: 'dev' },
  { name: '测试', code: 'test' },
  { name: '生产', code: 'prod' },
] as const;

/** 项目服务负责项目范围查询、创建和资源级权限判定。 */
@Injectable()
export class ProjectService {
  public constructor(private readonly database: PrismaDatabaseService) {}

  /** 创建项目并在同一事务内启用源语言和默认环境。 */
  public async create(principal: AuthPrincipal, input: Contracts.CreateProjectInput): Promise<Contracts.ProjectListItem> {
    this.requireGlobalAdmin(principal);
    const project = await this.database.prisma.$transaction(async (transaction) => {
      const created = await transaction.project.create({
        data: {
          name: input.name,
          slug: input.slug,
          description: input.description,
          sourceLanguageId: input.sourceLanguageId,
          createdById: principal.userId,
          members: { create: { userId: principal.userId, role: 'owner' } },
          languages: { create: { languageId: input.sourceLanguageId } },
          environments: { create: DEFAULT_ENVIRONMENTS.map((environment) => ({ name: environment.name, code: environment.code })) },
        },
        include: { sourceLanguage: true },
      });
      return created;
    });
    return this.toListItem(project);
  }

  /** 按当前主体的项目成员关系分页查询项目，admin 可查看全部未删除项目。 */
  public async list(principal: AuthPrincipal, query: Types.PageQueryInput & { search?: string }): Promise<Types.PageData<Contracts.ProjectListItem>> {
    const where = {
      isDeleted: false,
      ...(query.search === undefined || query.search.length === 0
        ? {}
        : { OR: [{ name: { contains: query.search, mode: 'insensitive' as const } }, { slug: { contains: query.search, mode: 'insensitive' as const } }] }),
      ...(principal.globalRole === Enums.GlobalRole.Admin ? {} : { members: { some: { userId: principal.userId } } }),
    };
    const [items, total] = await Promise.all([
      this.database.prisma.project.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        include: { sourceLanguage: true },
      }),
      this.database.prisma.project.count({ where }),
    ]);
    return { items: items.map((item) => this.toListItem(item)), total };
  }

  /** 获取单个项目并再次校验当前主体是否属于该项目。 */
  public async getById(principal: AuthPrincipal, id: string): Promise<Contracts.ProjectListItem> {
    const project = await this.database.prisma.project.findUnique({ where: { id }, include: { sourceLanguage: true, members: true } });
    if (project === null || project.isDeleted) throw new BusinessError('not_found', { resource: 'project' });
    const isMember = project.members.some((member) => member.userId === principal.userId);
    if (principal.globalRole !== Enums.GlobalRole.Admin && !isMember) throw new BusinessError('forbidden', { resource: 'project' });
    return this.toListItem(project);
  }

  /** 编辑项目基础信息，仅允许 owner、maintainer 或全局管理员操作。 */
  public async update(principal: AuthPrincipal, id: string, input: Contracts.UpdateProjectInput): Promise<Contracts.ProjectListItem> {
    await this.requireProjectRole(principal, id, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer]);
    const data = {
      ...(input.name === undefined ? {} : { name: input.name }),
      ...(input.description === undefined ? {} : { description: input.description }),
      ...(input.sourceLanguageId === undefined ? {} : { sourceLanguageId: input.sourceLanguageId }),
    };
    const project = await this.database.prisma.project.update({ where: { id, isDeleted: false }, data, include: { sourceLanguage: true } });
    return this.toListItem(project);
  }

  /** 软删除项目，避免历史版本和审计记录失去归属。 */
  public async remove(principal: AuthPrincipal, id: string): Promise<{ success: true }> {
    await this.requireProjectRole(principal, id, [Enums.ProjectRole.Owner]);
    await this.database.prisma.project.update({ where: { id, isDeleted: false }, data: { isDeleted: true } });
    return { success: true };
  }

  /** 分页返回项目环境。 */
  public async listEnvironments(principal: AuthPrincipal, projectId: string): Promise<readonly Contracts.Environment[]> {
    await this.requireProjectRole(principal, projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer, Enums.ProjectRole.Developer, Enums.ProjectRole.Translator, Enums.ProjectRole.Reviewer, Enums.ProjectRole.Guest]);
    const environments = await this.database.prisma.environment.findMany({ where: { projectId }, orderBy: { code: 'asc' } });
    return environments.map((environment) => this.toEnvironment(environment));
  }

  /** 创建项目环境。 */
  public async createEnvironment(principal: AuthPrincipal, projectId: string, input: Contracts.CreateEnvironmentInput): Promise<Contracts.Environment> {
    await this.requireProjectRole(principal, projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer]);
    const environment = await this.database.prisma.environment.create({ data: { projectId, name: input.name, code: input.code } });
    return this.toEnvironment(environment);
  }

  /** 修改项目环境名称或 code。 */
  public async updateEnvironment(principal: AuthPrincipal, id: string, input: Contracts.UpdateEnvironmentInput): Promise<Contracts.Environment> {
    const current = await this.database.prisma.environment.findUnique({ where: { id } });
    if (current === null) throw new BusinessError('not_found', { resource: 'environment' });
    await this.requireProjectRole(principal, current.projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer]);
    const data = {
      ...(input.name === undefined ? {} : { name: input.name }),
      ...(input.code === undefined ? {} : { code: input.code }),
    };
    const environment = await this.database.prisma.environment.update({ where: { id }, data });
    return this.toEnvironment(environment);
  }

  /** 删除项目环境。 */
  public async removeEnvironment(principal: AuthPrincipal, id: string): Promise<{ success: true }> {
    const current = await this.database.prisma.environment.findUnique({ where: { id } });
    if (current === null) throw new BusinessError('not_found', { resource: 'environment' });
    await this.requireProjectRole(principal, current.projectId, [Enums.ProjectRole.Owner, Enums.ProjectRole.Maintainer]);
    await this.database.prisma.environment.delete({ where: { id } });
    return { success: true };
  }

  /** 要求当前主体具有全局管理员权限。 */
  private requireGlobalAdmin(principal: AuthPrincipal): void {
    if (principal.globalRole !== Enums.GlobalRole.Admin) throw new BusinessError('forbidden', { resource: 'admin' });
  }

  /** 校验主体对指定项目资源的成员权限，默认拒绝。 */
  private async requireProjectRole(principal: AuthPrincipal, projectId: string, roles: readonly Enums.ProjectRole[]): Promise<void> {
    if (principal.globalRole === Enums.GlobalRole.Admin) return;
    const membership = await this.database.prisma.projectMember.findUnique({ where: { projectId_userId: { projectId, userId: principal.userId } } });
    if (membership === null || !roles.includes(membership.role as Enums.ProjectRole)) throw new BusinessError('forbidden', { resource: 'project' });
  }

  /** 将数据库读模型映射为不暴露内部关联和自增字段的公共模型。 */
  private toListItem(project: { id: string; name: string; slug: string; description: string; sourceLanguageId: string; reviewRequired: boolean; updatedAt: Date }): Contracts.ProjectListItem {
    return {
      id: project.id,
      name: project.name,
      slug: project.slug,
      description: project.description,
      sourceLanguageId: project.sourceLanguageId,
      reviewRequired: project.reviewRequired,
      updatedAt: project.updatedAt.toISOString(),
    };
  }

  /** 映射环境读模型为公开返回结构。 */
  private toEnvironment(environment: { id: string; projectId: string; name: string; code: string; currentVersionId: string | null }): Contracts.Environment {
    return { id: environment.id, projectId: environment.projectId, name: environment.name, code: environment.code, currentVersionId: environment.currentVersionId };
  }
}
