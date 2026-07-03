import { describe, it, expect } from 'vitest';
import { detectHealthCorrelations } from './health-correlations';

describe('detectHealthCorrelations', () => {
  it('detects low sleep vs anxiety', () => {
    const correlations = detectHealthCorrelations({
      metrics: [
        { id: '1', date: '2026-07-01', mood: 5, anxiety: 8, stress: 7, energy: 4, source: 'manual', recordedAt: 't' },
        { id: '2', date: '2026-07-02', mood: 6, anxiety: 4, stress: 4, energy: 6, source: 'manual', recordedAt: 't' },
        { id: '3', date: '2026-07-03', mood: 5, anxiety: 7, stress: 6, energy: 5, source: 'manual', recordedAt: 't' },
      ],
      healthSnapshots: [
        { date: '2026-07-01', sleepHours: 5, steps: 3000, activeMinutes: 10 },
        { date: '2026-07-02', sleepHours: 8, steps: 7000, activeMinutes: 40 },
        { date: '2026-07-03', sleepHours: 5.5, steps: 4000, activeMinutes: 20 },
      ],
    });
    expect(correlations.some((c) => c.id === 'sleep_anxiety')).toBe(true);
  });
});
