import type React from 'react';
import { AntdThemeProvider } from './theme/antd-theme-provider';
import { ThemeModeProvider } from './theme/theme-context';

type ProviderComponent = (props: { children: React.ReactNode }) => React.JSX.Element;

/** Provider 按数组顺序聚合，避免深层 JSX 嵌套。 */
const providers: readonly ProviderComponent[] = [ThemeModeProvider, AntdThemeProvider];

export function AppProviders(props: { children: React.ReactNode }): React.JSX.Element {
  return providers.reduceRight<React.JSX.Element>(
    (accumulator, Provider) => <Provider>{accumulator}</Provider>,
    <>{props.children}</>,
  );
}
