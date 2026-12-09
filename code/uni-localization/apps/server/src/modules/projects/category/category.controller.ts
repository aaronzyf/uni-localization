import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { Contracts, Types } from '@uni-localization/shared';
import { AuthGuard, type AuthenticatedRequest } from '../../auth/auth.guard';
import { CategoryService } from './category.service';
import { assertInvariant } from '../../../http/errors';

/** 分类接口；所有操作均在服务层执行项目资源授权。 */
@Controller('api/projects/:projectId/categories')
@UseGuards(AuthGuard)
export class CategoryController {
  public constructor(private readonly categoryService: CategoryService) {}

  /** 分页查询分类。 */
  @Get()
  public list(@Req() request: AuthenticatedRequest, @Param('projectId') projectId: string, @Query() query: Record<string, unknown>): Promise<Types.PageData<Contracts.Category>> {
    const page = Types.pageQuerySchema.parse(query);
    const search = typeof query.search === 'string' ? query.search.trim() : undefined;
    return this.categoryService.list(this.requirePrincipal(request), projectId, { ...page, ...(search === undefined ? {} : { search }) });
  }

  /** 创建分类。 */
  @Post()
  public create(@Req() request: AuthenticatedRequest, @Param('projectId') projectId: string, @Body() body: unknown): Promise<Contracts.Category> {
    return this.categoryService.create(this.requirePrincipal(request), projectId, Contracts.createCategorySchema.parse(body));
  }

  /** 修改分类展示名称。 */
  @Patch(':id')
  public update(@Req() request: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown): Promise<Contracts.Category> {
    return this.categoryService.update(this.requirePrincipal(request), id, Contracts.updateCategorySchema.parse(body));
  }

  /** 删除空分类。 */
  @Delete(':id')
  public remove(@Req() request: AuthenticatedRequest, @Param('id') id: string): Promise<{ success: true }> {
    return this.categoryService.remove(this.requirePrincipal(request), id);
  }

  /** 获取认证主体。 */
  private requirePrincipal(request: AuthenticatedRequest) {
    assertInvariant(request.principal !== undefined, 'Authenticated request is missing its principal');
    return request.principal;
  }
}
