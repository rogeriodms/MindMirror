import { getModelPath } from './model-manager';
import { isWhisperNativeAvailable } from './native-runtime';
import type { Transcriber, TranscriptionResult } from './transcriber';

function whisperLanguage(locale: string): string {
  if (locale.startsWith('pt')) return 'pt';
  if (locale.startsWith('es')) return 'es';
  return 'en';
}

export class WhisperTranscriber implements Transcriber {
  private context: { transcribe: (path: string, opts: { language?: string }) => Promise<{ result?: string; text?: string }> } | null = null;

  async isReady(): Promise<boolean> {
    if (!(await isWhisperNativeAvailable())) return false;
    const path = await getModelPath('whisper');
    return !!path;
  }

  private async ensureContext(): Promise<boolean> {
    if (this.context) return true;
    const modelPath = await getModelPath('whisper');
    if (!modelPath) return false;
    const { initWhisper } = await import('whisper.rn');
    this.context = await initWhisper({ filePath: modelPath });
    return true;
  }

  async transcribe(filePath: string, locale: string, _durationSeconds?: number): Promise<TranscriptionResult | null> {
    if (!(await this.ensureContext()) || !this.context) return null;
    const language = whisperLanguage(locale);
    const result = await this.context.transcribe(filePath, { language });
    const transcript = (result.result ?? result.text ?? '').trim();
    if (!transcript) return null;
    return {
      transcript,
      confidence: 0.85,
      language: locale,
    };
  }
}
