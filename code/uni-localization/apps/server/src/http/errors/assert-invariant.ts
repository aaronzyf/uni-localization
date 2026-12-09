import { DefectError } from './defect-error';

/** 断言必须成立的内部不变量；失败时抛出不会伪装成业务错误的缺陷。 */
export function assertInvariant(
  condition: unknown,
  reason: string,
  context: Readonly<Record<string, string | number | boolean>> = {},
): asserts condition {
  if (!condition) throw new DefectError(reason, context);
}
