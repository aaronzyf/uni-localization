/** 固定取值集合统一使用枚举，避免在类型定义中重复字面量。 */
export enum ServiceStatus {
  Ok = 'ok',
  Degraded = 'degraded',
}

export enum ThemeMode {
  Light = 'light',
  Dark = 'dark',
}

export enum LocaleCode {
  ZhCN = 'zh-CN',
}
