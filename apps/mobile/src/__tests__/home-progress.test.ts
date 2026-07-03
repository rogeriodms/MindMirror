import { describe, it, expect } from 'vitest';

function progressMessage(morningDone: boolean, eveningDone: boolean): 'none' | 'partial' | 'complete' {
  const done = (morningDone ? 1 : 0) + (eveningDone ? 1 : 0);
  if (done === 0) return 'none';
  if (done === 2) return 'complete';
  return 'partial';
}

describe('home progress message', () => {
  it('returns none when no check-ins', () => {
    expect(progressMessage(false, false)).toBe('none');
  });

  it('returns partial when one check-in', () => {
    expect(progressMessage(true, false)).toBe('partial');
    expect(progressMessage(false, true)).toBe('partial');
  });

  it('returns complete when both check-ins done', () => {
    expect(progressMessage(true, true)).toBe('complete');
  });
});
