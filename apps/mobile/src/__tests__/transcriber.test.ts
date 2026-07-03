import { describe, it, expect } from 'vitest';
import { MockTranscriber, createTranscriber } from '../ai/transcriber';

describe('transcriber', () => {
  it('mock transcriber is ready and returns localized transcript', async () => {
    const t = new MockTranscriber();
    expect(await t.isReady()).toBe(true);
    const result = await t.transcribe('file:///voice.m4a', 'pt-BR', 12);
    expect(result?.transcript).toContain('12s');
    expect(result?.confidence).toBeGreaterThan(0);
  });

  it('createTranscriber returns mock by default', async () => {
    const t = createTranscriber();
    expect(await t.isReady()).toBe(true);
  });
});
