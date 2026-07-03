import * as FileSystem from 'expo-file-system';

export interface ModelManifest {
  name: string;
  version: string;
  fileName: string;
  sizeBytes: number;
  importedAt: string;
  source: 'bundled' | 'imported' | 'download';
}

const MANIFEST_PATH = `${FileSystem.documentDirectory}models/manifest.json`;
const MODELS_DIR = `${FileSystem.documentDirectory}models/`;

export const DEFAULT_MODEL = {
  name: 'llama-3.2-1b-q4',
  version: '0.1.0',
  fileName: 'llama-3.2-1b-q4.gguf',
  expectedSizeMb: 800,
};

export async function ensureModelsDir(): Promise<void> {
  await FileSystem.makeDirectoryAsync(MODELS_DIR, { intermediates: true });
}

export async function getModelManifest(): Promise<ModelManifest | null> {
  try {
    const info = await FileSystem.getInfoAsync(MANIFEST_PATH);
    if (!info.exists) return null;
    const raw = await FileSystem.readAsStringAsync(MANIFEST_PATH);
    return JSON.parse(raw) as ModelManifest;
  } catch {
    return null;
  }
}

export async function getModelPath(): Promise<string | null> {
  const manifest = await getModelManifest();
  if (!manifest) return null;
  const path = `${MODELS_DIR}${manifest.fileName}`;
  const info = await FileSystem.getInfoAsync(path);
  return info.exists ? path : null;
}

export async function getModelDiskUsageMb(): Promise<number> {
  const manifest = await getModelManifest();
  if (!manifest) return 0;
  return Math.round(manifest.sizeBytes / (1024 * 1024));
}

export async function importModelFromUri(sourceUri: string, fileName = DEFAULT_MODEL.fileName): Promise<ModelManifest> {
  await ensureModelsDir();
  const dest = `${MODELS_DIR}${fileName}`;
  await FileSystem.copyAsync({ from: sourceUri, to: dest });
  const info = await FileSystem.getInfoAsync(dest);
  const manifest: ModelManifest = {
    name: DEFAULT_MODEL.name,
    version: DEFAULT_MODEL.version,
    fileName,
    sizeBytes: info.exists && 'size' in info ? info.size ?? 0 : 0,
    importedAt: new Date().toISOString(),
    source: 'imported',
  };
  await FileSystem.writeAsStringAsync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  return manifest;
}

export async function removeModel(): Promise<void> {
  const manifest = await getModelManifest();
  if (manifest) {
    const path = `${MODELS_DIR}${manifest.fileName}`;
    await FileSystem.deleteAsync(path, { idempotent: true });
  }
  await FileSystem.deleteAsync(MANIFEST_PATH, { idempotent: true });
}

export async function isModelReady(): Promise<boolean> {
  const path = await getModelPath();
  return !!path;
}

/** Reserved for native llama.cpp binding in dev client */
export async function loadNativeModel(): Promise<boolean> {
  const ready = await isModelReady();
  if (!ready) return false;
  // Native integration point — returns false until llama.cpp module is linked
  return false;
}
