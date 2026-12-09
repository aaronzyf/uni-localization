import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Contracts } from '@uni-localization/shared';
import { AuthGuard, type AuthenticatedRequest } from './auth.guard';
import { AuthService } from './auth.service';
import { assertInvariant } from '../../http/errors';

/** 提供本地登录、当前主体查询和退出登录接口。 */
@Controller('api/auth')
export class AuthController {
  public constructor(private readonly authService: AuthService) {}

  /** 校验登录表单后创建无状态认证会话。 */
  @Post('login')
  public login(@Body() body: unknown): Promise<Contracts.AuthSession> {
    return this.authService.login(Contracts.loginSchema.parse(body));
  }

  /** 返回当前认证主体，身份只来自 Bearer token。 */
  @Get('me')
  @UseGuards(AuthGuard)
  public me(@Req() request: AuthenticatedRequest): AuthenticatedRequest['principal'] {
    return request.principal;
  }

  /** 撤销当前主体的令牌版本。 */
  @Post('logout')
  @UseGuards(AuthGuard)
  public async logout(@Req() request: AuthenticatedRequest): Promise<{ success: true }> {
    assertInvariant(request.principal !== undefined, 'Authenticated request is missing its principal');
    await this.authService.logout(request.principal);
    return { success: true };
  }
}
