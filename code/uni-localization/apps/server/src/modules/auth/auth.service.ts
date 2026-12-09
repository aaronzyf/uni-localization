import { createHmac, randomBytes, scrypt as nodeScrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { Contracts } from '@uni-localization/shared';
import { PrismaDatabaseService } from '../../infrastructure/database/prisma-database.service';
import { ConfigService } from '../../config/config.service';
import type { AuthPrincipal } from './auth.types';
import { BusinessError } from '../../http/errors';

const scrypt = promisify(nodeScrypt);
const ACCESS_TOKEN_SECONDS = 900;
const REFRESH_TOKEN_SECONDS = 60 * 60 * 24 * 30;

interface TokenPayload {
  readonly sub: string;
  readonly role: string;
  readonly version: number;
  readonly kind: 'access' | 'refresh';
  readonly exp: number;
}

const tokenPayloadSchema = z.object({
  sub: z.string().uuid(),
  role: z.string(),
  version: z.number().int().nonnegative(),
  kind: z.enum(['access', 'refresh']),
  exp: z.number().int().positive(),
});

/** 认证服务负责密码校验、无状态令牌签发和当前主体解析。 */
@Injectable()
export class AuthService {
  public constructor(
    private readonly database: PrismaDatabaseService,
    private readonly config: ConfigService,
  ) {}

  /** 校验本地账号并签发 access/refresh 双令牌。 */
  public async login(input: Contracts.LoginInput): Promise<Contracts.AuthSession> {
    const user = await this.database.prisma.user.findUnique({ where: { username: input.username } });
    if (user === null || !user.isActive || this.isLocked(user.lockedUntil) || user.passwordHash === null) {
      throw new BusinessError('unauthorized', {});
    }
    const passwordMatches = await this.verifyPassword(input.password, user.passwordHash);
    if (!passwordMatches) {
      await this.database.prisma.user.update({
        where: { id: user.id },
        data: { failedLogins: { increment: 1 }, lockedUntil: user.failedLogins + 1 >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null },
      });
      throw new BusinessError('unauthorized', {});
    }
    await this.database.prisma.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } });
    const now = Math.floor(Date.now() / 1000);
    return {
      accessToken: this.sign({ sub: user.id, role: user.globalRole, version: user.tokenVersion, kind: 'access', exp: now + ACCESS_TOKEN_SECONDS }),
      refreshToken: this.sign({ sub: user.id, role: user.globalRole, version: user.tokenVersion, kind: 'refresh', exp: now + REFRESH_TOKEN_SECONDS }),
      expiresInSeconds: ACCESS_TOKEN_SECONDS,
    };
  }

  /** 为本地管理员创建初始账号；调用方必须在更高层完成管理员权限控制。 */
  public async createLocalUser(input: { username: string; password: string; displayName: string; email?: string }): Promise<{ id: string }> {
    const passwordHash = await this.hashPassword(input.password);
    const user = await this.database.prisma.user.create({
      data: {
        username: input.username,
        passwordHash,
        displayName: input.displayName,
        ...(input.email === undefined ? {} : { email: input.email }),
      },
      select: { id: true },
    });
    return user;
  }

  /** 解析并校验 access token，返回服务端认定的身份上下文。 */
  public async authenticate(authorization: string | undefined): Promise<AuthPrincipal> {
    if (authorization === undefined || !authorization.startsWith('Bearer ')) {
      throw new BusinessError('unauthorized', {});
    }
    const payload = this.verify(authorization.slice('Bearer '.length));
    if (payload.kind !== 'access') {
      throw new BusinessError('unauthorized', {});
    }
    const user = await this.database.prisma.user.findUnique({ where: { id: payload.sub } });
    if (user === null || !user.isActive || user.tokenVersion !== payload.version) {
      throw new BusinessError('unauthorized', {});
    }
    return { userId: user.id, globalRole: user.globalRole as AuthPrincipal['globalRole'], tokenVersion: user.tokenVersion };
  }

  /** 撤销主体当前签发的 refresh token 和 access token。 */
  public async logout(principal: AuthPrincipal): Promise<void> {
    await this.database.prisma.user.update({ where: { id: principal.userId }, data: { tokenVersion: { increment: 1 } } });
  }

  /** 校验锁定时间是否仍在未来。 */
  private isLocked(lockedUntil: Date | null): boolean {
    return lockedUntil !== null && lockedUntil.getTime() > Date.now();
  }

  /** 使用 scrypt 验证慢哈希密码。 */
  private async verifyPassword(password: string, stored: string): Promise<boolean> {
    const [saltText, hashText] = stored.split(':');
    if (saltText === undefined || hashText === undefined) return false;
    const derived = (await scrypt(password, Buffer.from(saltText, 'base64'), 64)) as Buffer;
    const expected = Buffer.from(hashText, 'base64');
    return expected.length === derived.length && timingSafeEqual(expected, derived);
  }

  /** 生成带随机盐的密码哈希，供账号创建流程复用。 */
  public async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16);
    const derived = (await scrypt(password, salt, 64)) as Buffer;
    return `${salt.toString('base64')}:${derived.toString('base64')}`;
  }

  /** 生成 HMAC-SHA256 JWT 风格令牌。 */
  private sign(payload: TokenPayload): string {
    const encodedPayload = this.encode(JSON.stringify(payload));
    const header = this.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const content = `${header}.${encodedPayload}`;
    const signature = createHmac('sha256', this.config.jwtSecret).update(content).digest('base64url');
    return `${content}.${signature}`;
  }

  /** 校验令牌签名和过期时间。 */
  private verify(token: string): TokenPayload {
    const parts = token.split('.');
    if (parts.length !== 3) throw new BusinessError('unauthorized', {});
    const [header, encodedPayload, signature] = parts;
    if (header === undefined || encodedPayload === undefined || signature === undefined) throw new BusinessError('unauthorized', {});
    const expected = createHmac('sha256', this.config.jwtSecret).update(`${header}.${encodedPayload}`).digest('base64url');
    if (expected !== signature) throw new BusinessError('unauthorized', {});
    let decoded: unknown;
    try {
      decoded = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as unknown;
    } catch (error) {
      throw new BusinessError('unauthorized', {}, { cause: error });
    }
    const result = tokenPayloadSchema.safeParse(decoded);
    if (!result.success) throw new BusinessError('unauthorized', {});
    if (result.data.exp <= Math.floor(Date.now() / 1000)) throw new BusinessError('unauthorized', {});
    return result.data;
  }

  /** 将 UTF-8 文本编码为 URL 安全 Base64。 */
  private encode(value: string): string {
    return Buffer.from(value, 'utf8').toString('base64url');
  }
}
