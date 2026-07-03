export interface ColorScheme {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceGlass: string;
  primary: string;
  primaryMuted: string;
  primarySoft: string;
  onPrimary: string;
  text: string;
  textMuted: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
  morning: string;
  morningSoft: string;
  evening: string;
  eveningSoft: string;
  tabBar: string;
  tabBarBorder: string;
}

export const darkTheme: ColorScheme = {
  background: '#0f1419',
  surface: '#1a2332',
  surfaceElevated: '#243044',
  surfaceGlass: 'rgba(36, 48, 68, 0.85)',
  primary: '#6b9fff',
  primaryMuted: '#4a7fd4',
  primarySoft: 'rgba(107, 159, 255, 0.15)',
  onPrimary: '#ffffff',
  text: '#f0f4f8',
  textMuted: '#94a3b8',
  border: '#2d3a4f',
  success: '#4ade80',
  warning: '#fbbf24',
  danger: '#f87171',
  morning: '#f59e0b',
  morningSoft: 'rgba(245, 158, 11, 0.18)',
  evening: '#8b5cf6',
  eveningSoft: 'rgba(139, 92, 246, 0.18)',
  tabBar: '#1a2332',
  tabBarBorder: '#2d3a4f',
};

export const lightTheme: ColorScheme = {
  background: '#f4f7fb',
  surface: '#ffffff',
  surfaceElevated: '#eef2f8',
  surfaceGlass: 'rgba(255, 255, 255, 0.92)',
  primary: '#3b6fd9',
  primaryMuted: '#2f5bb5',
  primarySoft: 'rgba(59, 111, 217, 0.12)',
  onPrimary: '#ffffff',
  text: '#0f172a',
  textMuted: '#64748b',
  border: '#dbe3ef',
  success: '#16a34a',
  warning: '#d97706',
  danger: '#dc2626',
  morning: '#ea580c',
  morningSoft: 'rgba(234, 88, 12, 0.12)',
  evening: '#7c3aed',
  eveningSoft: 'rgba(124, 58, 237, 0.12)',
  tabBar: '#ffffff',
  tabBarBorder: '#dbe3ef',
};

export type ThemeMode = 'system' | 'light' | 'dark';

export function resolveTheme(mode: ThemeMode, systemScheme: 'light' | 'dark' | null | undefined): ColorScheme {
  if (mode === 'light') return lightTheme;
  if (mode === 'dark') return darkTheme;
  return systemScheme === 'light' ? lightTheme : darkTheme;
}
