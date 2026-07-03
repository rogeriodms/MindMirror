import React, { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, resolveTheme, type ColorScheme, type ThemeMode } from './themes';

interface ThemeContextValue {
  colors: ColorScheme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: darkTheme,
  themeMode: 'system',
  setThemeMode: async () => {},
  isDark: true,
});

export function ThemeProvider({
  children,
  initialMode = 'system',
  onThemeModeChange,
}: {
  children: ReactNode;
  initialMode?: ThemeMode;
  onThemeModeChange?: (mode: ThemeMode) => Promise<void>;
}) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>(initialMode);

  useEffect(() => {
    setThemeModeState(initialMode);
  }, [initialMode]);

  const colors = useMemo(
    () => resolveTheme(themeMode, systemScheme),
    [themeMode, systemScheme],
  );

  const isDark = colors === darkTheme || (themeMode === 'system' && systemScheme !== 'light');

  const setThemeMode = async (mode: ThemeMode) => {
    setThemeModeState(mode);
    await onThemeModeChange?.(mode);
  };

  return (
    <ThemeContext.Provider value={{ colors, themeMode, setThemeMode, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
