import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ZodError } from 'zod';
import { Types } from '@uni-localization/shared';

interface JsonResponse {
  status(code: number): JsonResponse;
  json(body: unknown): void;
}

/** 将边界错误映射为统一响应，避免向客户端泄露堆栈、SQL 或上游错误文本。 */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  /** 生成统一错误信封并保留请求标识。 */
  public catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<JsonResponse>();
    const requestId = randomUUID();
    const mapped = this.map(exception);
    response.status(mapped.status).json({ data: null, error: mapped.error, requestId });
  }

  /** 将不同错误类型映射到稳定的公共错误码。 */
  private map(exception: unknown): { status: number; error: Types.ApiError } {
    if (exception instanceof ZodError) {
      return { status: HttpStatus.BAD_REQUEST, error: { code: Types.ApiErrorCode.ValidationFailed, message: '请求参数校验失败' } };
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const code = status === HttpStatus.UNAUTHORIZED
        ? Types.ApiErrorCode.Unauthorized
        : status === HttpStatus.FORBIDDEN
          ? Types.ApiErrorCode.Forbidden
          : status === HttpStatus.NOT_FOUND
            ? Types.ApiErrorCode.NotFound
            : status === HttpStatus.CONFLICT
              ? Types.ApiErrorCode.Conflict
              : Types.ApiErrorCode.Internal;
      return { status, error: { code, message: status >= 500 ? '服务暂时不可用' : this.safeHttpMessage(exception) } };
    }
    return { status: HttpStatus.INTERNAL_SERVER_ERROR, error: { code: Types.ApiErrorCode.Internal, message: '服务暂时不可用' } };
  }

  /** 只返回框架提供的安全消息，不回传未知异常文本。 */
  private safeHttpMessage(exception: HttpException): string {
    const payload = exception.getResponse();
    if (typeof payload === 'string') return payload;
    if (typeof payload === 'object' && payload !== null && 'message' in payload) {
      const message = payload.message;
      return typeof message === 'string' ? message : '请求失败';
    }
    return '请求失败';
  }
}
