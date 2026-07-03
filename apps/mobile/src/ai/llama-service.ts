import { getModelPath } from './model-manager';
import { isLlamaNativeAvailable } from './native-runtime';

interface LlamaContext {
  completion(
    params: {
      messages: Array<{ role: string; content: string }>;
      n_predict?: number;
      temperature?: number;
    },
    callback?: (data: { token: string }) => void,
  ): Promise<{ text: string }>;
  embedding(text: string): Promise<{ embedding: number[] }>;
  release(): Promise<void>;
}

type ActiveMode = 'chat' | 'embedding' | null;

let chatContext: LlamaContext | null = null;
let embeddingContext: LlamaContext | null = null;
let activeMode: ActiveMode = null;

async function loadLlamaModule() {
  return import('llama.rn');
}

async function unloadContext(ctx: LlamaContext | null): Promise<void> {
  if (!ctx) return;
  try {
    await ctx.release();
  } catch {
    // ignore release errors in tests
  }
}

async function switchMode(mode: ActiveMode): Promise<void> {
  if (activeMode === mode) return;
  if (activeMode === 'chat') {
    await unloadContext(chatContext);
    chatContext = null;
  }
  if (activeMode === 'embedding') {
    await unloadContext(embeddingContext);
    embeddingContext = null;
  }
  activeMode = mode;
}

export async function ensureChatContext(): Promise<boolean> {
  if (!(await isLlamaNativeAvailable())) return false;
  const modelPath = await getModelPath('llm');
  if (!modelPath) return false;
  if (chatContext) {
    activeMode = 'chat';
    return true;
  }

  await switchMode(null);
  const { initLlama } = await loadLlamaModule();
  chatContext = await initLlama({
    model: modelPath,
    use_mlock: false,
    n_ctx: 2048,
    n_gpu_layers: 0,
  });
  activeMode = 'chat';
  return true;
}

export async function ensureEmbeddingContext(): Promise<boolean> {
  if (!(await isLlamaNativeAvailable())) return false;
  const modelPath = await getModelPath('embedding');
  if (!modelPath) return false;
  if (embeddingContext) {
    activeMode = 'embedding';
    return true;
  }

  await switchMode(null);
  const { initLlama } = await loadLlamaModule();
  embeddingContext = await initLlama({
    model: modelPath,
    use_mlock: false,
    n_ctx: 512,
    n_gpu_layers: 0,
    embedding: true,
  });
  activeMode = 'embedding';
  return true;
}

export async function complete(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 512,
): Promise<string | null> {
  const ready = await ensureChatContext();
  if (!ready || !chatContext) return null;

  const result = await chatContext.completion({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    n_predict: maxTokens,
    temperature: 0.3,
  });

  return result.text?.trim() ?? null;
}

export async function embed(text: string): Promise<Float32Array | null> {
  const ready = await ensureEmbeddingContext();
  if (!ready || !embeddingContext) return null;

  const result = await embeddingContext.embedding(text);
  if (!result?.embedding) return null;
  return new Float32Array(result.embedding);
}

export async function unloadAll(): Promise<void> {
  await switchMode(null);
}
