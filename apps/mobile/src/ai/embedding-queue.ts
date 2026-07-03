import type { Repositories } from '../repositories';
import { MODEL_CATALOG } from './model-manager';
import { embed } from './llama-service';
import { safeError } from '../utils/safe-logger';
import type { EmbeddingSourceType } from '../repositories/embeddings-repository';

interface EmbeddingJob {
  sourceType: EmbeddingSourceType;
  sourceId: string;
  text: string;
}

export class EmbeddingQueue {
  private queue: EmbeddingJob[] = [];
  private processing = false;
  private repos: Repositories | null = null;

  setRepositories(repos: Repositories): void {
    this.repos = repos;
  }

  enqueue(sourceType: EmbeddingSourceType, sourceId: string, text: string): void {
    if (!text.trim()) return;
    this.queue.push({ sourceType, sourceId, text: text.trim() });
    void this.processNext();
  }

  private async processNext(): Promise<void> {
    if (this.processing || !this.repos) return;
    const job = this.queue.shift();
    if (!job) return;

    this.processing = true;
    try {
      const vector = await embed(job.text);
      if (!vector) return;
      await this.repos.embeddings.upsert({
        sourceType: job.sourceType,
        sourceId: job.sourceId,
        vector,
        modelVersion: MODEL_CATALOG.embedding.version,
      });
    } catch (e) {
      safeError('embedding failed', e);
    } finally {
      this.processing = false;
      void this.processNext();
    }
  }
}

export const embeddingQueue = new EmbeddingQueue();
