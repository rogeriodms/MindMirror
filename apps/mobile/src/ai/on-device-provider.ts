import type { AnalysisResult, LocalAiProvider, AiModelStatus } from './local-ai-provider';
import { ReflectiveLocalAiProvider } from './reflective-provider';
import {
  buildAnalyzeEntryPrompt,
  parseEntryExtraction,
  extractionToSummary,
} from '@mindmirror/core';
import { parseStructuredAnalysis } from './structured-analysis';

async function modelHelpers() {
  return import('./model-manager');
}

export class OnDeviceLocalAiProvider implements LocalAiProvider {
  private reflective = new ReflectiveLocalAiProvider();

  async isReady(): Promise<boolean> {
    const { isModelReady, loadNativeModel } = await modelHelpers();
    const hasModel = await isModelReady('llm');
    if (!hasModel) return false;
    return loadNativeModel();
  }

  async getStatus(): Promise<AiModelStatus> {
    const {
      getModelDiskUsageMb,
      getModelManifest,
      isModelReady,
      loadNativeModel,
      MODEL_CATALOG,
    } = await modelHelpers();
    const manifest = await getModelManifest('llm');
    const hasModel = await isModelReady('llm');
    const nativeReady = hasModel ? await loadNativeModel() : false;
    const diskMb = await getModelDiskUsageMb();
    return {
      mode: nativeReady ? 'native' : 'reflective',
      ready: true,
      modelName: nativeReady ? (manifest?.name ?? MODEL_CATALOG.llm.name) : 'reflective-analyzer',
      diskSpaceMb: diskMb || null,
      version: nativeReady ? (manifest?.version ?? null) : '1.0.0',
      fallbackActive: hasModel && !nativeReady,
    };
  }

  async analyzeEntry(text: string, locale: string): Promise<AnalysisResult> {
    const nativeReady = await this.isReady();
    if (nativeReady) {
      const userPrompt = buildAnalyzeEntryPrompt(text, locale);
      const { complete } = await import('./llama-service');
      const raw = await complete(
        'You are MindMirror. Return ONLY valid JSON as specified. No markdown.',
        userPrompt,
        512,
      );
      const extraction = raw ? parseEntryExtraction(raw) : null;
      if (extraction) {
        const structured = parseStructuredAnalysis(
          JSON.stringify({
            summary: extractionToSummary(extraction, locale),
            emotions: extraction.emotions.map((e) => e.name),
            suggestions: extraction.cognitiveDistortions.map((d) => d.phrase).filter(Boolean),
            topics: extraction.topics,
            confidence: extraction.sentiment,
          }),
          locale,
        );
        if (structured.suggestions.length === 0) {
          const reflective = await this.reflective.analyzeEntry(text, locale);
          structured.suggestions = reflective.suggestions;
        }
        return {
          summary: structured.summary,
          emotions: structured.emotions,
          suggestions: structured.suggestions,
        };
      }
    }

    const analysis = await this.reflective.analyzeEntry(text, locale);
    const structured = parseStructuredAnalysis(
      JSON.stringify({
        summary: analysis.summary,
        emotions: analysis.emotions,
        suggestions: analysis.suggestions,
        topics: [],
        confidence: nativeReady ? 0.85 : 0.7,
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
