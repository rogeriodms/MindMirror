import { describe, it, expect } from 'vitest';
import { isAdAllowedRoute } from '../ads/ad-config';

describe('isAdAllowedRoute', () => {
  it('allows tab root screens', () => {
    expect(isAdAllowedRoute('/')).toBe(true);
    expect(isAdAllowedRoute('/history')).toBe(true);
    expect(isAdAllowedRoute('/dashboard')).toBe(true);
    expect(isAdAllowedRoute('/settings')).toBe(true);
  });

  it('blocks sensitive flows', () => {
    expect(isAdAllowedRoute('/checkin/morning')).toBe(false);
    expect(isAdAllowedRoute('/journal/new')).toBe(false);
    expect(isAdAllowedRoute('/crisis')).toBe(false);
    expect(isAdAllowedRoute('/onboarding/welcome')).toBe(false);
  });
});
