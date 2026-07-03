import { analyzeJournalEntry } from '@mindmirror/core';
import type { AnalysisResult, LocalAiProvider, AiModelStatus } from './local-ai-provider';

export class ReflectiveLocalAiProvider implements LocalAiProvider {
  async isReady(): Promise<boolean> {
    return true;
  }

  async getStatus(): Promise<AiModelStatus> {
    return {
      mode: 'reflective',
      ready: true,
      modelName: 'reflective-analyzer',
      diskSpaceMb: null,
      version: '1.0.0',
      fallbackActive: false,
    };
  }

  async analyzeEntry(text: string, locale: string): Promise<AnalysisResult> {
    const analysis = analyzeJournalEntry(text, locale);
    return {
      summary: analysis.summary,
      emotions: analysis.emotions,
      suggestions: analysis.suggestions,
    };
  }
}
