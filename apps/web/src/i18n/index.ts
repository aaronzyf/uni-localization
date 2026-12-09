import { Enums } from '@uni-localization/shared';
import { zhCN } from './messages/zh-CN';

/** 界面文案入口。当前固定中文，扩展多语言时替换此处实现即可。 */
export namespace I18n {
  export const locale: Enums.LocaleCode = Enums.LocaleCode.ZhCN;

  export function t(key: string): string {
    const message = zhCN[key];
    return message === undefined ? key : message;
  }
}
