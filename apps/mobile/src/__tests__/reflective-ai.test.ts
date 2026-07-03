import { describe, it, expect } from 'vitest';
import { ReflectiveLocalAiProvider } from '../ai/reflective-provider';

describe('ReflectiveLocalAiProvider', () => {
  it('analyzes real journal text instead of generic mock output', async () => {
    const provider = new ReflectiveLocalAiProvider();
    const text = 'Hoje me senti muito ansioso no trabalho com a pressão da reunião.';
    const result = await provider.analyzeEntry(text, 'pt-BR');

    expect(result.emotions).toContain('anxiety');
    expect(result.summary).toContain('trabalho');
    expect(result.summary).not.toContain('Com base nos seus registros');
    expect(result.suggestions.length).toBeGreaterThan(0);
  });
});
