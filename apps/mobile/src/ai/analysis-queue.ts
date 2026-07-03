import type { InsightEvidence } from '@mindmirror/core';
import { validateInsight } from '@mindmirror/core/safety';
import type { Repositories } from '../repositories';
import type { AnalysisJob, AnalysisResult, LocalAiProvider, AiRuntimeMode } from './local-ai-provider';
import { createLocalAiProvider, MockLocalAiProvider } from './local-ai-provider';
import { generateId } from '../utils/uuid';
import { safeError, safeLog } from '../utils/safe-logger';

export type AiMode = AiRuntimeMode;

class DisabledAiProvider implements LocalAiProvider {
  async isReady(): Promise<boolean> {
    return false;
  }
  async getStatus() {
    return createLocalAiProvider('disabled').getStatus();
  }
  async analyzeEntry(): Promise<AnalysisResult> {
    throw new Error('AI disabled');
  }
}

export function createAiProvider(mode: AiMode): LocalAiProvider {
  if (mode === 'disabled') return new DisabledAiProvider();
  return createLocalAiProvider(mode);
}

type JobListener = (job: AnalysisJob, result?: AnalysisResult) => void;

export class AnalysisQueue {
  private queue: AnalysisJob[] = [];
  private listeners: JobListener[] = [];
  private processing = false;
  private provider: LocalAiProvider = createLocalAiProvider('mock');
  private repos: Repositories | null = null;

  setProvider(provider: LocalAiProvider): void {
    this.provider = provider;
  }

  setRepositories(repos: Repositories): void {
    this.repos = repos;
  }

  enqueue(entryId: string, entryText: string, locale: string): AnalysisJob | null {
    const job: AnalysisJob = {
      id: generateId(),
      entryId,
      entryText,
      locale,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    this.queue.push(job);
    void this.processNext();
    return job;
  }

  onComplete(listener: JobListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private async processNext(): Promise<void> {
    if (this.processing) return;
    const job = this.queue.find((j) => j.status === 'pending');
    if (!job) return;

    this.processing = true;
    job.status = 'processing';
    try {
      const status = await this.provider.getStatus();
      let activeProvider = this.provider;
      if (!status.ready && status.mode === 'on_device') {
        activeProvider = new MockLocalAiProvider();
        safeLog('AI on_device fallback to mock', { entryId: job.entryId });
      }
      const result = await activeProvider.analyzeEntry(job.entryText, job.locale);
      const validated = validateInsight(result.summary, job.locale);
      if (!validated.safe || !validated.sanitizedText) {
        job.status = 'failed';
        this.listeners.forEach((l) => l(job));
        return;
      }
      const finalResult = { ...result, summary: validated.sanitizedText };
      job.status = 'done';

      if (this.repos) {
        const evidence: InsightEvidence[] = [
          { entryId: job.entryId, excerpt: '[redacted]', date: new Date().toISOString().slice(0, 10) },
        ];
        await this.repos.insights.create({
          type: 'suggestion',
          content: finalResult.summary,
          confidence: status.fallbackActive ? 0.4 : 0.6,
          evidence,
          entryIds: [job.entryId],
        });
      }

      this.listeners.forEach((l) => l(job, finalResult));
    } catch (e) {
      safeError('analysis failed', e);
      job.status = 'failed';
      this.listeners.forEach((l) => l(job));
    } finally {
      this.processing = false;
      void this.processNext();
    }
  }
}

export const analysisQueue = new AnalysisQueue();
