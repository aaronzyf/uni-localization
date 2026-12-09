import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type React from 'react';
import { Enums } from '@uni-localization/shared';
import { storage } from '../../infrastructure/storage';

const THEME_STORAGE_KEY = 'uni-localization.theme';

interface ThemeContextValue {
  mode: Enums.ThemeMode;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readInitialMode(): Enums.ThemeMode {
  const stored = storage.get(THEME_STORAGE_KEY);
  if (stored === Enums.ThemeMode.Light || stored === Enums.ThemeMode.Dark) {
    return stored;
  }
  return Enums.ThemeMode.Light;
}

export function ThemeModeProvider(props: { children: React.ReactNode }): React.JSX.Element {
  const [mode, setMode] = useState<Enums.ThemeMode>(readInitialMode);

  const toggle = useCallback((): void => {
    setMode((current) => (current === Enums.ThemeMode.Light ? Enums.ThemeMode.Dark : Enums.ThemeMode.Light));
  }, []);

  useEffect(() => {
    storage.set(THEME_STORAGE_KEY, mode);
  }, [mode]);

  const value = useMemo<ThemeContextValue>(() => ({ mode, toggle }), [mode, toggle]);
  return <ThemeContext.Provider value={value}>{props.children}</ThemeContext.Provider>;
}

export function useThemeMode(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (value === null) {
    throw new Error('useThemeMode must be used inside ThemeModeProvider');
  }
  return value;
}
