import { Types } from '@uni-localization/shared';

type BusinessErrorCode = Types.BusinessErrorCode;
type BusinessErrorParameters = Types.BusinessErrorParameters;

/** 业务错误是预期内的 4xx 结果，属于 API 合同的一部分。 */
export class BusinessError<TCode extends BusinessErrorCode> extends Error {
  public readonly code: TCode;
  public readonly params: BusinessErrorParameters[TCode];
  public readonly status: number;

  public constructor(code: TCode, params: BusinessErrorParameters[TCode], options?: ErrorOptions) {
    super(code, options);
    this.name = 'BusinessError';
    this.code = code;
    this.params = params;
    this.status = Types.ErrorCatalog[code].status;
  }
}
