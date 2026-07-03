import { describe, it, expect } from 'vitest';
import { resolveTheme, darkTheme, lightTheme } from '../theme/themes';

describe('resolveTheme', () => {
  it('returns light theme when mode is light', () => {
    expect(resolveTheme('light', 'dark')).toBe(lightTheme);
  });

  it('returns dark theme when mode is dark', () => {
    expect(resolveTheme('dark', 'light')).toBe(darkTheme);
  });

  it('follows system scheme when mode is system', () => {
    expect(resolveTheme('system', 'light')).toBe(lightTheme);
    expect(resolveTheme('system', 'dark')).toBe(darkTheme);
  });
});
