export interface AnalysisJob {
  id: string;
  entryId: string;
  entryText: string;
  locale: string;
  status: 'pending' | 'processing' | 'done' | 'failed';
  createdAt: string;
}

export interface AnalysisResult {
  summary: string;
  emotions: string[];
  suggestions: string[];
}

export type AiRuntimeMode = 'mock' | 'on_device' | 'disabled';

export interface AiModelStatus {
  mode: AiRuntimeMode;
  ready: boolean;
  modelName: string | null;
  diskSpaceMb: number | null;
  version: string | null;
  fallbackActive: boolean;
}

export interface LocalAiProvider {
  analyzeEntry(text: string, locale: string): Promise<AnalysisResult>;
  isReady(): Promise<boolean>;
  getStatus(): Promise<AiModelStatus>;
}

export class MockLocalAiProvider implements LocalAiProvider {
  async isReady(): Promise<boolean> {
    return true;
  }

  async getStatus(): Promise<AiModelStatus> {
    return {
      mode: 'mock',
      ready: true,
      modelName: 'mock-reflective-v1',
      diskSpaceMb: null,
      version: '0.1.0',
      fallbackActive: false,
    };
  }

  async analyzeEntry(_text: string, locale: string): Promise<AnalysisResult> {
    const prefix =
      locale === 'en'
        ? 'Based on your entries'
        : locale === 'es'
          ? 'Según tus registros'
          : 'Com base nos seus registros';

    return {
      summary: `${prefix}, este registro parece refletir um momento importante do seu dia.`,
      emotions: ['reflection'],
      suggestions: [
        locale === 'en'
          ? 'What pattern might be repeating here?'
          : locale === 'es'
            ? '¿Qué patrón podría estar repitiéndose aquí?'
            : 'Que padrão pode estar se repetindo aqui?',
      ],
    };
  }
}

export class DisabledLocalAiProvider implements LocalAiProvider {
  async isReady(): Promise<boolean> {
    return false;
  }

  async getStatus(): Promise<AiModelStatus> {
    return {
      mode: 'disabled',
      ready: false,
      modelName: null,
      diskSpaceMb: null,
      version: null,
      fallbackActive: false,
    };
  }

  async analyzeEntry(): Promise<AnalysisResult> {
    throw new Error('AI disabled');
  }
}

export function createLocalAiProvider(mode: AiRuntimeMode): LocalAiProvider {
  if (mode === 'disabled') return new DisabledLocalAiProvider();
  if (mode === 'on_device') {
    // Keep the native/experimental path lazy so JS-only tests and Expo Go do not load it eagerly.
    const { OnDeviceLocalAiProvider } = require('./on-device-provider') as typeof import('./on-device-provider');
    return new OnDeviceLocalAiProvider();
  }
  return new MockLocalAiProvider();
}
