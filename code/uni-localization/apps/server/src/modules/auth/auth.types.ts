import type { Enums } from '@uni-localization/shared';

/** 已通过认证的请求主体。 */
export interface AuthPrincipal {
  readonly userId: string;
  readonly globalRole: Enums.GlobalRole;
  readonly tokenVersion: number;
}
