import { describe, it, expect } from 'vitest';
import { analyzeJournalEntry } from './reflective-analyzer';

describe('analyzeJournalEntry', () => {
  it('detects anxiety and work topics in Portuguese', () => {
    const result = analyzeJournalEntry(
      'Hoje no trabalho me senti muito ansioso com a reunião e a pressão do projeto.',
      'pt-BR',
    );
    expect(result.emotions).toContain('anxiety');
    expect(result.topics).toContain('work');
    expect(result.summary).toContain('trabalho');
    expect(result.suggestions.length).toBeGreaterThan(0);
    expect(result.confidence).toBeGreaterThan(0.5);
  });

  it('detects sadness in English', () => {
    const result = analyzeJournalEntry('I feel sad and lonely today after a hard day.', 'en');
    expect(result.emotions).toContain('sadness');
    expect(result.summary.toLowerCase()).toMatch(/sad|lonely|important/);
  });

  it('handles very short entries', () => {
    const result = analyzeJournalEntry('ok', 'pt-BR');
    expect(result.confidence).toBeLessThan(0.5);
    expect(result.suggestions.length).toBeGreaterThan(0);
  });
});
