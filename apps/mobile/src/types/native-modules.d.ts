declare module 'llama.rn' {
  export interface LlamaContext {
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

  export function initLlama(params: {
    model: string;
    use_mlock?: boolean;
    n_ctx?: number;
    n_gpu_layers?: number;
    embedding?: boolean;
  }): Promise<LlamaContext>;
}

declare module 'whisper.rn' {
  export interface WhisperContext {
    transcribe(path: string, opts: { language?: string }): Promise<{ result?: string; text?: string }>;
  }

  export function initWhisper(params: { filePath: string }): Promise<WhisperContext>;
}
