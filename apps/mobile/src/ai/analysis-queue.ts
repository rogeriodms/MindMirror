import type { InsightEvidence } from '@mindmirror/core';
import { validateInsight } from '@mindmirror/core/safety';
import type { Repositories } from '../repositories';
import { createMindMirrorAiProvider } from './mindmirror-ai-provider';
import type { AnalysisJob, AnalysisResult, LocalAiProvider } from './local-ai-provider';
import { generateId } from '../utils/uuid';
import { safeError } from '../utils/safe-logger';

export function createAiProvider(): LocalAiProvider {
  return createMindMirrorAiProvider();
}

type JobListener = (job: AnalysisJob, result?: AnalysisResult) => void;

export class AnalysisQueue {
  private queue: AnalysisJob[] = [];
  private listeners: JobListener[] = [];
  private processing = false;
  private provider: LocalAiProvider = createAiProvider();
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
      const result = await this.provider.analyzeEntry(job.entryText, job.locale);
      const validated = validateInsight(result.summary, job.locale);
      if (!validated.safe || !validated.sanitizedText) {
        job.status = 'failed';
        this.listeners.forEach((l) => l(job));
        return;
      }
      const finalResult = { ...result, summary: validated.sanitizedText };
      job.status = 'done';

      if (this.repos) {
        const excerpt = job.entryText.slice(0, 120);
        const evidence: InsightEvidence[] = [
          { entryId: job.entryId, excerpt, date: new Date().toISOString().slice(0, 10) },
        ];
        await this.repos.insights.create({
          type: 'suggestion',
          content: finalResult.summary,
          confidence: status.fallbackActive ? 0.55 : 0.75,
          evidence,
          entryIds: [job.entryId],
        });
        const { embeddingQueue } = await import('./embedding-queue');
        const { longitudinalQueue } = await import('./longitudinal-queue');
        embeddingQueue.enqueue('journal', job.entryId, job.entryText);
        longitudinalQueue.enqueue(job.entryId, job.entryText, job.locale);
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
