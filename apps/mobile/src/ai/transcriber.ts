export interface TranscriptionResult {
  transcript: string;
  confidence: number;
  language?: string;
}

export interface Transcriber {
  isReady(): Promise<boolean>;
  transcribe(filePath: string, locale: string): Promise<TranscriptionResult | null>;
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
  // Future native integration point (whisper.rn / whisper.cpp in dev client).
  return new StubTranscriber();
}
