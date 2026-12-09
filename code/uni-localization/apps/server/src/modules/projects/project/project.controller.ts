import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { Contracts, Types } from '@uni-localization/shared';
import { AuthGuard, type AuthenticatedRequest } from '../../auth/auth.guard';
import { ProjectService } from './project.service';
import { assertInvariant } from '../../../http/errors';

/** 项目资源接口；每个方法都通过认证 guard 和 service 资源授权。 */
@Controller('api/projects')
@UseGuards(AuthGuard)
export class ProjectController {
  public constructor(private readonly projectService: ProjectService) {}

  /** 创建项目并初始化默认环境。 */
  @Post()
  public async create(@Req() request: AuthenticatedRequest, @Body() body: unknown): Promise<Contracts.ProjectListItem> {
    return this.projectService.create(this.requirePrincipal(request), Contracts.createProjectSchema.parse(body));
  }

  /** 按主体可见范围分页返回项目。 */
  @Get()
  public list(@Req() request: AuthenticatedRequest, @Query() query: Record<string, unknown>): Promise<Types.PageData<Contracts.ProjectListItem>> {
    const page = Types.pageQuerySchema.parse(query);
    const searchValue = typeof query.search === 'string' ? query.search.trim() : undefined;
    return this.projectService.list(this.requirePrincipal(request), { ...page, ...(searchValue === undefined ? {} : { search: searchValue }) });
  }

  /** 读取项目详情并执行资源级授权。 */
  @Get(':id')
  public getById(@Req() request: AuthenticatedRequest, @Param('id') id: string): Promise<Contracts.ProjectListItem> {
    return this.projectService.getById(this.requirePrincipal(request), id);
  }

  /** 编辑项目基础信息。 */
  @Patch(':id')
  public update(@Req() request: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown): Promise<Contracts.ProjectListItem> {
    return this.projectService.update(this.requirePrincipal(request), id, Contracts.updateProjectSchema.parse(body));
  }

  /** 软删除项目。 */
  @Delete(':id')
  public remove(@Req() request: AuthenticatedRequest, @Param('id') id: string): Promise<{ success: true }> {
    return this.projectService.remove(this.requirePrincipal(request), id);
  }

  /** 获取项目环境列表。 */
  @Get(':id/environments')
  public listEnvironments(@Req() request: AuthenticatedRequest, @Param('id') id: string): Promise<readonly Contracts.Environment[]> {
    return this.projectService.listEnvironments(this.requirePrincipal(request), id);
  }

  /** 创建项目环境。 */
  @Post(':id/environments')
  public createEnvironment(@Req() request: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown): Promise<Contracts.Environment> {
    return this.projectService.createEnvironment(this.requirePrincipal(request), id, Contracts.createEnvironmentSchema.parse(body));
  }

  /** 更新项目环境。 */
  @Patch('environments/:environmentId')
  public updateEnvironment(@Req() request: AuthenticatedRequest, @Param('environmentId') id: string, @Body() body: unknown): Promise<Contracts.Environment> {
    return this.projectService.updateEnvironment(this.requirePrincipal(request), id, Contracts.updateEnvironmentSchema.parse(body));
  }

  /** 删除项目环境。 */
  @Delete('environments/:environmentId')
  public removeEnvironment(@Req() request: AuthenticatedRequest, @Param('environmentId') id: string): Promise<{ success: true }> {
    return this.projectService.removeEnvironment(this.requirePrincipal(request), id);
  }

  /** 从请求上取得已由 guard 写入的主体。 */
  private requirePrincipal(request: AuthenticatedRequest) {
    assertInvariant(request.principal !== undefined, 'Authenticated request is missing its principal');
    return request.principal;
  }
}
