import * as FileSystem from 'expo-file-system/legacy';

export type ModelKind = 'llm' | 'embedding' | 'whisper';

export interface ModelManifest {
  kind: ModelKind;
  name: string;
  version: string;
  fileName: string;
  sizeBytes: number;
  importedAt: string;
  source: 'bundled' | 'imported' | 'download';
}

export interface ModelCatalogEntry {
  kind: ModelKind;
  name: string;
  version: string;
  fileName: string;
  expectedSizeMb: number;
  downloadUrl: string;
}

const MODELS_DIR = `${FileSystem.documentDirectory}models/`;
const MANIFESTS_PATH = `${FileSystem.documentDirectory}models/manifests.json`;

export const MODEL_CATALOG: Record<ModelKind, ModelCatalogEntry> = {
  llm: {
    kind: 'llm',
    name: 'llama-3.2-1b-instruct-q4',
    version: '1.0.0',
    fileName: 'llama-3.2-1b-instruct-q4_k_m.gguf',
    expectedSizeMb: 800,
    downloadUrl:
      'https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/main/Llama-3.2-1B-Instruct-Q4_K_M.gguf',
  },
  embedding: {
    kind: 'embedding',
    name: 'nomic-embed-text-v1.5-q8',
    version: '1.0.0',
    fileName: 'nomic-embed-text-v1.5-f16.gguf',
    expectedSizeMb: 80,
    downloadUrl:
      'https://huggingface.co/nomic-ai/nomic-embed-text-v1.5-GGUF/resolve/main/nomic-embed-text-v1.5-f16.gguf',
  },
  whisper: {
    kind: 'whisper',
    name: 'whisper-base-q5',
    version: '1.0.0',
    fileName: 'ggml-base-q5_1.bin',
    expectedSizeMb: 60,
    downloadUrl:
      'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base-q5_1.bin',
  },
};

/** @deprecated use MODEL_CATALOG.llm */
export const DEFAULT_MODEL = MODEL_CATALOG.llm;

async function readManifests(): Promise<ModelManifest[]> {
  try {
    const info = await FileSystem.getInfoAsync(MANIFESTS_PATH);
    if (!info.exists) return [];
    const raw = await FileSystem.readAsStringAsync(MANIFESTS_PATH);
    return JSON.parse(raw) as ModelManifest[];
  } catch {
    return [];
  }
}

async function writeManifests(manifests: ModelManifest[]): Promise<void> {
  await ensureModelsDir();
  await FileSystem.writeAsStringAsync(MANIFESTS_PATH, JSON.stringify(manifests, null, 2));
}

export async function ensureModelsDir(): Promise<void> {
  await FileSystem.makeDirectoryAsync(MODELS_DIR, { intermediates: true });
}

export async function getModelManifest(kind: ModelKind = 'llm'): Promise<ModelManifest | null> {
  const manifests = await readManifests();
  return manifests.find((m) => m.kind === kind) ?? null;
}

export async function getModelPath(kind: ModelKind): Promise<string | null> {
  const manifest = await getModelManifest(kind);
  if (!manifest) return null;
  const path = `${MODELS_DIR}${manifest.fileName}`;
  const info = await FileSystem.getInfoAsync(path);
  return info.exists ? path : null;
}

export async function getModelDiskUsageMb(): Promise<number> {
  const manifests = await readManifests();
  return Math.round(manifests.reduce((sum, m) => sum + m.sizeBytes, 0) / (1024 * 1024));
}

export async function getAllModelStatuses(): Promise<
  Array<{ kind: ModelKind; ready: boolean; manifest: ModelManifest | null; path: string | null }>
> {
  const kinds: ModelKind[] = ['llm', 'embedding', 'whisper'];
  const results = [];
  for (const kind of kinds) {
    const manifest = await getModelManifest(kind);
    const path = await getModelPath(kind);
    results.push({ kind, ready: !!path, manifest, path });
  }
  return results;
}

export async function importModelFromUri(
  sourceUri: string,
  kind: ModelKind = 'llm',
  fileName?: string,
): Promise<ModelManifest> {
  const catalog = MODEL_CATALOG[kind];
  const destName = fileName ?? catalog.fileName;
  await ensureModelsDir();
  const dest = `${MODELS_DIR}${destName}`;
  await FileSystem.copyAsync({ from: sourceUri, to: dest });
  const info = await FileSystem.getInfoAsync(dest);
  const manifest: ModelManifest = {
    kind,
    name: catalog.name,
    version: catalog.version,
    fileName: destName,
    sizeBytes: info.exists && 'size' in info ? info.size ?? 0 : 0,
    importedAt: new Date().toISOString(),
    source: 'imported',
  };
  const manifests = (await readManifests()).filter((m) => m.kind !== kind);
  manifests.push(manifest);
  await writeManifests(manifests);
  return manifest;
}

export async function saveDownloadedModel(
  kind: ModelKind,
  fileName: string,
  sizeBytes: number,
): Promise<ModelManifest> {
  const catalog = MODEL_CATALOG[kind];
  const manifest: ModelManifest = {
    kind,
    name: catalog.name,
    version: catalog.version,
    fileName,
    sizeBytes,
    importedAt: new Date().toISOString(),
    source: 'download',
  };
  const manifests = (await readManifests()).filter((m) => m.kind !== kind);
  manifests.push(manifest);
  await writeManifests(manifests);
  return manifest;
}

export async function removeModel(kind: ModelKind): Promise<void> {
  const manifest = await getModelManifest(kind);
  if (manifest) {
    await FileSystem.deleteAsync(`${MODELS_DIR}${manifest.fileName}`, { idempotent: true });
  }
  const manifests = (await readManifests()).filter((m) => m.kind !== kind);
  await writeManifests(manifests);
}

export async function isModelReady(kind: ModelKind = 'llm'): Promise<boolean> {
  return !!(await getModelPath(kind));
}

export type DownloadProgress = (progress: number) => void;

export async function downloadModel(
  kind: ModelKind,
  onProgress?: DownloadProgress,
): Promise<ModelManifest> {
  const catalog = MODEL_CATALOG[kind];
  await ensureModelsDir();
  const dest = `${MODELS_DIR}${catalog.fileName}`;

  const callback = onProgress
    ? (data: { totalBytesWritten: number; totalBytesExpectedToWrite: number }) => {
        if (data.totalBytesExpectedToWrite > 0) {
          onProgress(data.totalBytesWritten / data.totalBytesExpectedToWrite);
        }
      }
    : undefined;

  const result = await FileSystem.createDownloadResumable(
    catalog.downloadUrl,
    dest,
    {},
    callback,
  ).downloadAsync();

  if (!result?.uri) throw new Error(`Download failed for ${kind}`);
  const info = await FileSystem.getInfoAsync(dest);
  return saveDownloadedModel(
    kind,
    catalog.fileName,
    info.exists && 'size' in info ? info.size ?? 0 : 0,
  );
}

export async function loadNativeModel(): Promise<boolean> {
  const ready = await isModelReady('llm');
  if (!ready) return false;
  const { isLlamaNativeAvailable } = await import('./native-runtime');
  if (!(await isLlamaNativeAvailable())) return false;
  const { ensureChatContext } = await import('./llama-service');
  return ensureChatContext();
}

export async function loadEmbeddingModel(): Promise<boolean> {
  const ready = await isModelReady('embedding');
  if (!ready) return false;
  const { isLlamaNativeAvailable } = await import('./native-runtime');
  if (!(await isLlamaNativeAvailable())) return false;
  const { ensureEmbeddingContext } = await import('./llama-service');
  return ensureEmbeddingContext();
}
