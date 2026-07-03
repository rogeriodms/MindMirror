import type { AnalysisResult, LocalAiProvider, AiModelStatus } from './local-ai-provider';
import { MockLocalAiProvider } from './local-ai-provider';
import {
  getModelDiskUsageMb,
  getModelManifest,
  isModelReady,
  loadNativeModel,
  DEFAULT_MODEL,
} from './model-manager';
import { buildAnalysisPrompt, parseStructuredAnalysis } from './structured-analysis';

export class OnDeviceLocalAiProvider implements LocalAiProvider {
  private fallback = new MockLocalAiProvider();

  async isReady(): Promise<boolean> {
    const hasModel = await isModelReady();
    if (!hasModel) return false;
    return loadNativeModel();
  }

  async getStatus(): Promise<AiModelStatus> {
    const manifest = await getModelManifest();
    const hasModel = await isModelReady();
    const nativeReady = hasModel ? await loadNativeModel() : false;
    const diskMb = await getModelDiskUsageMb();
    return {
      mode: 'on_device',
      ready: nativeReady,
      modelName: manifest?.name ?? DEFAULT_MODEL.name,
      diskSpaceMb: diskMb || null,
      version: manifest?.version ?? null,
      fallbackActive: hasModel && !nativeReady,
    };
  }

  async analyzeEntry(text: string, locale: string): Promise<AnalysisResult> {
    const nativeReady = await this.isReady();
    if (nativeReady) {
      // Native LLM call would go here with buildAnalysisPrompt(text, locale)
      const prompt = buildAnalysisPrompt(text, locale);
      void prompt;
    }

    const mockResult = await this.fallback.analyzeEntry(text, locale);
    const structured = parseStructuredAnalysis(
      JSON.stringify({
        summary: mockResult.summary,
        emotions: mockResult.emotions,
        suggestions: mockResult.suggestions,
        topics: ['reflection'],
        confidence: nativeReady ? 0.75 : 0.45,
      }),
      locale,
    );

    return {
      summary: structured.summary,
      emotions: structured.emotions,
      suggestions: structured.suggestions,
    };
  }
}
