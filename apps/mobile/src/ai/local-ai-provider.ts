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

export type AiRuntimeMode = 'reflective' | 'native';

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
