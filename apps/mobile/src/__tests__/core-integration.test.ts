import { describe, it, expect } from 'vitest';
import { resolveLocale, calculateWellbeingIndices, detectDeterministicPatterns } from '@mindmirror/core';
import { validateUserInput } from '@mindmirror/core/safety';
import { todayDateString, daysAgo } from '../utils/date';

describe('resolveLocale', () => {
  it('uses device locale when mode is device', () => {
    expect(resolveLocale('device', 'pt-BR', 'en-US')).toBe('en');
  });

  it('uses manual locale when mode is manual', () => {
    expect(resolveLocale('manual', 'es', 'en-US')).toBe('es');
  });
});

describe('date utils', () => {
  it('returns YYYY-MM-DD for today', () => {
    expect(todayDateString()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('computes days ago', () => {
    const result = daysAgo('2026-07-10', 3);
    expect(result).toBe('2026-07-07');
  });
});

describe('scale utils', () => {
  it('clamps values to 0-10', async () => {
    const { clampScale, isSameDay } = await import('../utils/date');
    expect(clampScale(15)).toBe(10);
    expect(clampScale(-2)).toBe(0);
    expect(isSameDay(todayDateString())).toBe(true);
    expect(isSameDay('2000-01-01')).toBe(false);
  });
});

describe('wellbeing indices', () => {
  it('calculates indices from metrics', () => {
    const indices = calculateWellbeingIndices([
      {
        date: '2026-07-01',
        morningDone: true,
        goalStatus: 'done',
        metrics: [
          {
            id: '1', date: '2026-07-01', mood: 8, anxiety: 3, stress: 2, energy: 7, source: 'manual', recordedAt: 't',
          },
        ],
      },
    ]);
    expect(indices.wellbeing).toBeGreaterThan(0);
    expect(indices.discipline).toBeGreaterThan(0);
  });
});

describe('deterministic patterns', () => {
  it('detects high stress pattern', () => {
    const days = Array.from({ length: 4 }, (_, i) => ({
      date: `2026-07-0${i + 1}`,
      morningDone: true,
      metrics: [
        { id: String(i), date: `2026-07-0${i + 1}`, mood: 5, anxiety: 6, stress: 8, energy: 4, source: 'manual' as const, recordedAt: 't' },
      ],
    }));
    const patterns = detectDeterministicPatterns(days);
    expect(patterns.some((p) => p.id === 'high_stress')).toBe(true);
  });
});

describe('safety', () => {
  it('detects crisis input', () => {
    const result = validateUserInput('quero morrer', 'pt-BR');
    expect(result.crisis).toBe(true);
    expect(result.safe).toBe(false);
  });
});
