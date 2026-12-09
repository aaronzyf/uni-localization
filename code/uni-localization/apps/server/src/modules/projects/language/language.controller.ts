import { Body, Controller, Get, Param, Patch, Req, UseGuards } from '@nestjs/common';
import { Contracts } from '@uni-localization/shared';
import { AuthGuard, type AuthenticatedRequest } from '../../auth/auth.guard';
import { LanguageService } from './language.service';
import { assertInvariant } from '../../../http/errors';

/** 语言字典与项目语言接口。 */
@Controller('api')
@UseGuards(AuthGuard)
export class LanguageController {
  public constructor(private readonly languageService: LanguageService) {}

  /** 查询系统语言字典。 */
  @Get('languages')
  public list(): Promise<readonly Contracts.Language[]> {
    return this.languageService.list();
  }

  /** 查询项目启用语言与逐语言进度。 */
  @Get('projects/:projectId/languages')
  public listProjectLanguages(@Req() request: AuthenticatedRequest, @Param('projectId') projectId: string): Promise<readonly Contracts.LanguageProgress[]> {
    return this.languageService.listProjectLanguages(this.requirePrincipal(request), projectId);
  }

  /** 启用或停用项目语言。 */
  @Patch('projects/:projectId/languages/:languageId')
  public toggleProjectLanguage(@Req() request: AuthenticatedRequest, @Param('projectId') projectId: string, @Param('languageId') languageId: string, @Body() body: unknown): Promise<{ enabled: boolean }> {
    const input = Contracts.projectLanguageToggleSchema.parse(body);
    return this.languageService.toggleProjectLanguage(this.requirePrincipal(request), projectId, languageId, input.enabled);
  }

  /** 获取认证主体。 */
  private requirePrincipal(request: AuthenticatedRequest) {
    assertInvariant(request.principal !== undefined, 'Authenticated request is missing its principal');
    return request.principal;
  }
}
