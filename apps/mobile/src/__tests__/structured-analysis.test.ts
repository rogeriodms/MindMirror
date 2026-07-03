import { describe, it, expect } from 'vitest';
import { parseStructuredAnalysis } from '../ai/structured-analysis';

describe('parseStructuredAnalysis', () => {
  it('parses JSON block from model output', () => {
    const raw = `Here is the analysis:\n{"summary":"Dia intenso","emotions":["anxiety"],"suggestions":["O que ajudou?"],"topics":["work"],"confidence":0.7}`;
    const result = parseStructuredAnalysis(raw, 'pt-BR');
    expect(result.summary).toBe('Dia intenso');
    expect(result.emotions).toContain('anxiety');
    expect(result.confidence).toBe(0.7);
  });

  it('falls back to plain text', () => {
    const result = parseStructuredAnalysis('Texto simples sem JSON', 'pt-BR');
    expect(result.summary).toContain('Texto simples');
  });
});
