import { describe, it, expect } from 'vitest';
import {
  parseEntryExtraction,
  rankSimilarEntries,
  buildAnalyzeEntryPrompt,
} from './psychological-engine';

describe('psychological-engine', () => {
  it('builds analyze prompt with entry text', () => {
    const prompt = buildAnalyzeEntryPrompt('Hoje me senti ansioso', 'pt-BR');
    expect(prompt).toContain('ansioso');
    expect(prompt).toContain('JSON');
  });

  it('parses extraction JSON', () => {
    const raw = '{"emotions":[{"name":"anxiety","intensity":0.8,"evidence":"test"}],"cognitiveDistortions":[],"topics":["work"],"sentiment":0.4}';
    const parsed = parseEntryExtraction(raw);
    expect(parsed?.emotions[0].name).toBe('anxiety');
    expect(parsed?.topics).toContain('work');
  });

  it('ranks similar entries by cosine score', () => {
    const query = new Float32Array([1, 0]);
    const ranked = rankSimilarEntries(query, [
      { sourceId: 'a', vector: new Float32Array([1, 0]), excerpt: 'a' },
      { sourceId: 'b', vector: new Float32Array([0, 1]), excerpt: 'b' },
    ]);
    expect(ranked[0].sourceId).toBe('a');
  });
});
