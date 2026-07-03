import { describe, it, expect } from 'vitest';
import { calculateWellbeingIndices, average } from './index-calculator';

describe('average', () => {
  it('returns 0 for empty', () => {
    expect(average([])).toBe(0);
  });

  it('computes mean', () => {
    expect(average([2, 4, 6])).toBe(4);
  });
});

describe('calculateWellbeingIndices', () => {
  it('returns zeros when no data', () => {
    const result = calculateWellbeingIndices([]);
    expect(result.wellbeing).toBe(0);
  });
});
