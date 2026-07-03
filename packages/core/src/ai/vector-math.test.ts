import { describe, it, expect } from 'vitest';
import { cosineSimilarity, serializeEmbedding, deserializeEmbedding } from './vector-math';

describe('vector-math', () => {
  it('computes cosine similarity', () => {
    const a = new Float32Array([1, 0, 0]);
    const b = new Float32Array([1, 0, 0]);
    expect(cosineSimilarity(a, b)).toBeCloseTo(1);
  });

  it('round-trips embedding serialization', () => {
    const original = new Float32Array([0.1, 0.2, 0.3]);
    const restored = deserializeEmbedding(serializeEmbedding(original));
    expect(restored[0]).toBeCloseTo(0.1);
    expect(restored[2]).toBeCloseTo(0.3);
  });
});
