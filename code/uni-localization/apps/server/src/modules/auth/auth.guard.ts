import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { AuthPrincipal } from './auth.types';

export interface AuthenticatedRequest {
  readonly headers: { readonly authorization?: string };
  principal?: AuthPrincipal;
}

/** Nest guard：所有受保护接口都必须从认证会话读取身份。 */
@Injectable()
export class AuthGuard implements CanActivate {
  public constructor(private readonly authService: AuthService) {}

  /** 解析 Bearer token 并把服务端确认的主体附加到请求。 */
  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    request.principal = await this.authService.authenticate(request.headers.authorization);
    return true;
  }
}
