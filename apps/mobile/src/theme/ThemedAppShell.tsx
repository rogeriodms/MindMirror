import React from 'react';
import { useApp } from '../providers/AppProvider';
import { ThemeProvider } from '../theme';
import type { ThemeMode } from '../theme';

export function ThemedAppShell({ children }: { children: React.ReactNode }) {
  const { repos, settings, refreshSettings } = useApp();

  const handleThemeChange = async (mode: ThemeMode) => {
    if (!repos) return;
    await repos.settings.set('themeMode', mode);
    await refreshSettings();
  };

  return (
    <ThemeProvider initialMode={settings?.themeMode ?? 'system'} onThemeModeChange={handleThemeChange}>
      {children}
    </ThemeProvider>
  );
}
