import {
  downloadModel,
  isModelReady,
  MODEL_CATALOG,
  type ModelKind,
} from './model-manager';
import { isLlamaNativeAvailable, isWhisperNativeAvailable } from './native-runtime';
import { safeLog } from '../utils/safe-logger';

export type ModelDownloadState = 'idle' | 'pending' | 'downloading' | 'ready' | 'unavailable' | 'failed';

export interface ModelDownloadStatus {
  kind: ModelKind;
  state: ModelDownloadState;
  progress: number;
}

export interface DownloaderSnapshot {
  active: boolean;
  models: Record<ModelKind, ModelDownloadStatus>;
}

const ORDER: ModelKind[] = ['whisper', 'embedding', 'llm'];

function initialModels(): Record<ModelKind, ModelDownloadStatus> {
  return {
    llm: { kind: 'llm', state: 'idle', progress: 0 },
    embedding: { kind: 'embedding', state: 'idle', progress: 0 },
    whisper: { kind: 'whisper', state: 'idle', progress: 0 },
  };
}

class ModelDownloader {
  private snapshot: DownloaderSnapshot = { active: false, models: initialModels() };
  private listeners = new Set<(s: DownloaderSnapshot) => void>();
  private running = false;

  getSnapshot(): DownloaderSnapshot {
    return this.snapshot;
  }

  subscribe(listener: (s: DownloaderSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    this.snapshot = { active: this.snapshot.active, models: { ...this.snapshot.models } };
    for (const l of this.listeners) l(this.snapshot);
  }

  private set(kind: ModelKind, patch: Partial<ModelDownloadStatus>): void {
    this.snapshot.models[kind] = { ...this.snapshot.models[kind], ...patch };
    this.emit();
  }

  /**
   * Ensures all AI models are present. Safe to call on every launch: it is a no-op
   * when native modules are unavailable (e.g. Expo Go) and skips models already
   * downloaded. Never throws.
   */
  async ensureAllModels(): Promise<void> {
    if (this.running) return;
    this.running = true;
    this.snapshot.active = true;
    this.emit();

    try {
      const llamaReady = await safeCheck(isLlamaNativeAvailable);
      const whisperReady = await safeCheck(isWhisperNativeAvailable);

      for (const kind of ORDER) {
        const nativeAvailable = kind === 'whisper' ? whisperReady : llamaReady;
        if (!nativeAvailable) {
          this.set(kind, { state: 'unavailable', progress: 0 });
          continue;
        }

        if (await safeCheck(() => isModelReady(kind))) {
          this.set(kind, { state: 'ready', progress: 1 });
          continue;
        }

        this.set(kind, { state: 'downloading', progress: 0 });
        const manifest = await downloadModel(kind, (p) => this.set(kind, { progress: p }));
        this.set(kind, manifest ? { state: 'ready', progress: 1 } : { state: 'failed', progress: 0 });
        if (manifest) safeLog(`model ready: ${kind}`, { size: MODEL_CATALOG[kind].expectedSizeMb });
      }
    } finally {
      this.running = false;
      this.snapshot.active = false;
      this.emit();
    }
  }

  /** Force a retry for a single model (used by the manual button in Settings). */
  async retry(kind: ModelKind): Promise<boolean> {
    const nativeAvailable =
      kind === 'whisper'
        ? await safeCheck(isWhisperNativeAvailable)
        : await safeCheck(isLlamaNativeAvailable);
    if (!nativeAvailable) {
      this.set(kind, { state: 'unavailable', progress: 0 });
      return false;
    }
    this.set(kind, { state: 'downloading', progress: 0 });
    const manifest = await downloadModel(kind, (p) => this.set(kind, { progress: p }));
    this.set(kind, manifest ? { state: 'ready', progress: 1 } : { state: 'failed', progress: 0 });
    return !!manifest;
  }
}

async function safeCheck(fn: () => Promise<boolean>): Promise<boolean> {
  try {
    return await fn();
  } catch {
    return false;
  }
}

export const modelDownloader = new ModelDownloader();
