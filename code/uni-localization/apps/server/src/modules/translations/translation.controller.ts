import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { Contracts, Types } from '@uni-localization/shared';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard';
import { TranslationService } from './translation.service';
import { assertInvariant } from '../../http/errors';

/** 翻译 Key 和译文版本接口。 */
@Controller('api')
@UseGuards(AuthGuard)
export class TranslationController {
  public constructor(private readonly translationService: TranslationService) {}

  /** 创建翻译 Key。 */
  @Post('translation-keys')
  public createKey(@Req() request: AuthenticatedRequest, @Body() body: unknown): Promise<Contracts.TranslationKey> {
    return this.translationService.createKey(this.requirePrincipal(request), Contracts.createTranslationKeySchema.parse(body));
  }

  /** 分页查询分类下的翻译 Key。 */
  @Get('categories/:categoryId/translation-keys')
  public listKeys(@Req() request: AuthenticatedRequest, @Param('categoryId') categoryId: string, @Query() query: Record<string, unknown>): Promise<Types.PageData<Contracts.TranslationKey>> {
    const page = Types.pageQuerySchema.parse(query);
    const search = typeof query.search === 'string' ? query.search.trim() : undefined;
    return this.translationService.listKeys(this.requirePrincipal(request), categoryId, { ...page, ...(search === undefined ? {} : { search }) });
  }

  /** 保存译文版本。 */
  @Post('translations')
  public saveTranslation(@Req() request: AuthenticatedRequest, @Body() body: unknown): Promise<Contracts.TranslationVersion> {
    return this.translationService.saveTranslation(this.requirePrincipal(request), Contracts.saveTranslationSchema.parse(body));
  }

  /** 获取认证主体。 */
  private requirePrincipal(request: AuthenticatedRequest) {
    assertInvariant(request.principal !== undefined, 'Authenticated request is missing its principal');
    return request.principal;
  }
}
