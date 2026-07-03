import { describe, it, expect, vi, beforeEach } from 'vitest';

const nativeState = { llama: false, whisper: false };
const managerState = {
  ready: new Set<string>(),
  downloadShouldFail: false,
};

vi.mock('../ai/native-runtime', () => ({
  isLlamaNativeAvailable: async () => nativeState.llama,
  isWhisperNativeAvailable: async () => nativeState.whisper,
}));

vi.mock('../ai/model-manager', () => ({
  MODEL_CATALOG: {
    llm: { expectedSizeMb: 770 },
    embedding: { expectedSizeMb: 140 },
    whisper: { expectedSizeMb: 57 },
  },
  isModelReady: async (kind: string) => managerState.ready.has(kind),
  downloadModel: async (kind: string, onProgress?: (p: number) => void) => {
    onProgress?.(0.5);
    if (managerState.downloadShouldFail) return null;
    managerState.ready.add(kind);
    return { kind, fileName: `${kind}.bin` };
  },
}));

async function loadFreshDownloader() {
  vi.resetModules();
  const mod = await import('../ai/model-downloader');
  return mod.modelDownloader;
}

describe('model-downloader', () => {
  beforeEach(() => {
    nativeState.llama = false;
    nativeState.whisper = false;
    managerState.ready = new Set();
    managerState.downloadShouldFail = false;
  });

  it('marks all models unavailable in Expo Go (no native modules) without throwing', async () => {
    const downloader = await loadFreshDownloader();
    await expect(downloader.ensureAllModels()).resolves.toBeUndefined();
    const snap = downloader.getSnapshot();
    expect(snap.models.llm.state).toBe('unavailable');
    expect(snap.models.embedding.state).toBe('unavailable');
    expect(snap.models.whisper.state).toBe('unavailable');
    expect(snap.active).toBe(false);
  });

  it('downloads missing models when native is available', async () => {
    nativeState.llama = true;
    nativeState.whisper = true;
    const downloader = await loadFreshDownloader();
    await downloader.ensureAllModels();
    const snap = downloader.getSnapshot();
    expect(snap.models.llm.state).toBe('ready');
    expect(snap.models.embedding.state).toBe('ready');
    expect(snap.models.whisper.state).toBe('ready');
  });

  it('skips models that are already downloaded', async () => {
    nativeState.llama = true;
    nativeState.whisper = true;
    managerState.ready = new Set(['llm', 'embedding', 'whisper']);
    const downloader = await loadFreshDownloader();
    await downloader.ensureAllModels();
    const snap = downloader.getSnapshot();
    expect(snap.models.whisper.progress).toBe(1);
    expect(snap.models.whisper.state).toBe('ready');
  });

  it('marks a model failed (never throws) when the download fails and allows retry', async () => {
    nativeState.llama = true;
    nativeState.whisper = true;
    managerState.downloadShouldFail = true;
    const downloader = await loadFreshDownloader();
    await downloader.ensureAllModels();
    expect(downloader.getSnapshot().models.llm.state).toBe('failed');

    managerState.downloadShouldFail = false;
    const ok = await downloader.retry('llm');
    expect(ok).toBe(true);
    expect(downloader.getSnapshot().models.llm.state).toBe('ready');
  });
});
