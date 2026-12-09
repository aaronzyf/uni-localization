import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  ExceptionFilter,
  ForbiddenException,
  HttpException,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
  UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ZodError } from 'zod';
import { Types } from '@uni-localization/shared';
import { BusinessError, DefectError } from './errors';

interface JsonResponse {
  status(code: number): JsonResponse;
  json(body: unknown): void;
}

/** 将边界错误映射为统一响应，避免向客户端泄露堆栈、SQL 或上游错误文本。 */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  /** 生成统一错误信封并保留请求标识。 */
  public catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<JsonResponse>();
    const requestId = randomUUID();
    const mapped = this.map(exception);
    if (mapped.kind === 'business') {
      this.logger.log(JSON.stringify({ code: mapped.error.code, params: mapped.error.params, requestId }));
    } else {
      this.logger.error(
        JSON.stringify({ code: Types.DefectErrorCode, params: {}, requestId, ...mapped.context }),
        mapped.stack,
      );
    }
    response.status(mapped.status).json({
      data: null,
      error: mapped.kind === 'business' ? mapped.error : { code: Types.DefectErrorCode, params: {} },
      requestId,
    });
  }

  /** 在 API 边界按错误类型映射为稳定业务错误或通用缺陷响应。 */
  private map(exception: unknown): MappedError {
    if (exception instanceof BusinessError) {
      return { kind: 'business', status: exception.status, error: { code: exception.code, params: exception.params } };
    }
    if (exception instanceof ZodError) {
      return {
        kind: 'business',
        status: Types.ErrorCatalog.validation_failed.status,
        error: { code: 'validation_failed', params: { issues: exception.issues.map((issue) => issue.path.join('.')) } },
      };
    }
    if (exception instanceof HttpException) {
      return this.mapFrameworkException(exception);
    }
    const defect = exception instanceof DefectError ? exception : new DefectError('Unhandled exception', {}, { cause: exception });
    return { kind: 'defect', status: 500, context: defect.context, stack: defect.stack };
  }

  /** 将框架边界异常按具体异常类适配为业务错误，不读取其文案。 */
  private mapFrameworkException(exception: HttpException): MappedError {
    if (exception instanceof UnauthorizedException) return this.business('unauthorized', {});
    if (exception instanceof ForbiddenException) return this.business('forbidden', { resource: 'request' });
    if (exception instanceof NotFoundException) return this.business('not_found', { resource: 'route' });
    if (exception instanceof ConflictException) return this.business('conflict', { resource: 'request' });
    if (exception instanceof BadRequestException || exception instanceof UnprocessableEntityException) {
      return this.business('validation_failed', { issues: [] });
    }
    const defect = new DefectError('Unhandled framework exception', { status: exception.getStatus() }, { cause: exception });
    return { kind: 'defect', status: 500, context: defect.context, stack: defect.stack };
  }

  /** 构造带目录状态和参数类型的业务错误映射。 */
  private business<TCode extends Types.BusinessErrorCode>(code: TCode, params: Types.BusinessErrorParameters[TCode]): MappedError {
    return { kind: 'business', status: Types.ErrorCatalog[code].status, error: { code, params } };
  }
}

type MappedError =
  | { kind: 'business'; status: number; error: Types.ApiError }
  | { kind: 'defect'; status: 500; context: Readonly<Record<string, string | number | boolean>>; stack: string | undefined };
