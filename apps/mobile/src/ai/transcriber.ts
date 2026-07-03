export interface TranscriptionResult {
  transcript: string;
  confidence: number;
  language?: string;
}

export interface Transcriber {
  isReady(): Promise<boolean>;
  transcribe(filePath: string, locale: string, durationSeconds?: number): Promise<TranscriptionResult | null>;
}

/** Used when native Whisper is unavailable (Expo Go / dev). */
export class MockTranscriber implements Transcriber {
  async isReady(): Promise<boolean> {
    return true;
  }

  async transcribe(_filePath: string, locale: string, durationSeconds = 0): Promise<TranscriptionResult> {
    const templates: Record<string, string> = {
      'pt-BR': `Diário por voz (${durationSeconds}s) — transcrição automática chegará no build nativo.`,
      en: `Voice journal (${durationSeconds}s) — automatic transcription arrives in the native build.`,
      es: `Diario por voz (${durationSeconds}s) — la transcripción automática llegará en el build nativo.`,
    };
    const lang = locale.startsWith('pt') ? 'pt-BR' : locale.startsWith('es') ? 'es' : 'en';
    return {
      transcript: templates[lang] ?? templates['pt-BR'],
      confidence: 0.6,
      language: lang,
    };
  }
}

export class StubTranscriber implements Transcriber {
  async isReady(): Promise<boolean> {
    return false;
  }

  async transcribe(): Promise<TranscriptionResult | null> {
    return null;
  }
}

export function createTranscriber(): Transcriber {
  return new MockTranscriber();
}

export async function resolveTranscriber(): Promise<Transcriber> {
  try {
    const { isWhisperNativeAvailable } = await import('./native-runtime');
    const { getModelPath } = await import('./model-manager');
    if ((await isWhisperNativeAvailable()) && (await getModelPath('whisper'))) {
      const { WhisperTranscriber } = await import('./whisper-transcriber');
      return new WhisperTranscriber();
    }
  } catch {
    // native module unavailable in Expo Go / tests
  }
  return new MockTranscriber();
}
