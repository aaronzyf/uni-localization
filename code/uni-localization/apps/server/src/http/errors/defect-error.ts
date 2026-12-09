/** 程序缺陷表示破坏不变量、代码错误或错误配置，不属于业务错误目录。 */
export class DefectError extends Error {
  public readonly context: Readonly<Record<string, string | number | boolean>>;

  public constructor(reason: string, context: Readonly<Record<string, string | number | boolean>> = {}, options?: ErrorOptions) {
    super(reason, options);
    this.name = 'DefectError';
    this.context = context;
  }
}
