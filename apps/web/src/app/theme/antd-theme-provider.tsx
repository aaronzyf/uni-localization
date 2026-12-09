import { ConfigProvider, theme as antdTheme } from 'antd';
import type React from 'react';
import { Enums } from '@uni-localization/shared';
import { useThemeMode } from './theme-context';

export function AntdThemeProvider(props: { children: React.ReactNode }): React.JSX.Element {
  const { mode } = useThemeMode();
  const algorithm = mode === Enums.ThemeMode.Dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm;

  return <ConfigProvider theme={{ algorithm }}>{props.children}</ConfigProvider>;
}
