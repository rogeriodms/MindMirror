import type { Repositories } from '../repositories';
import { safeError, safeLog } from '../utils/safe-logger';
import { analysisQueue } from './analysis-queue';
import { createTranscriber, type Transcriber } from './transcriber';

interface TranscriptionJob {
  audioId: string;
  locale: string;
}

export class TranscriptionQueue {
  private queue: TranscriptionJob[] = [];
  private processing = false;
  private repos: Repositories | null = null;
  private transcriber: Transcriber = createTranscriber();

  setRepositories(repos: Repositories): void {
    this.repos = repos;
  }

  setTranscriber(transcriber: Transcriber): void {
    this.transcriber = transcriber;
  }

  enqueue(audioId: string, locale: string): void {
    this.queue.push({ audioId, locale });
    void this.processNext();
  }

  pendingCount(): number {
    return this.queue.length;
  }

  private async processNext(): Promise<void> {
    if (this.processing || !this.repos) return;
    const job = this.queue.shift();
    if (!job) return;

    this.processing = true;
    try {
      const audio = await this.repos.audio.getById(job.audioId);
      if (!audio) return;

      const ready = await this.transcriber.isReady();
      if (!ready) {
        safeLog('transcriber not ready', { audioId: job.audioId });
        await this.repos.audio.setTranscript(job.audioId, '', 'pending');
        return;
      }

      const result = await this.transcriber.transcribe(
        audio.filePath,
        job.locale,
        audio.durationSeconds,
      );
      if (!result?.transcript.trim()) {
        await this.repos.audio.setTranscript(job.audioId, '', 'failed');
        return;
      }

      const transcript = result.transcript.trim();
      await this.repos.audio.setTranscript(job.audioId, transcript, 'done');
      if (audio.journalEntryId) {
        await this.repos.journal.updateBody(audio.journalEntryId, transcript);
        analysisQueue.enqueue(audio.journalEntryId, transcript, job.locale);
        const { embeddingQueue } = await import('./embedding-queue');
        embeddingQueue.enqueue('journal', audio.journalEntryId, transcript);
      }
    } catch (e) {
      safeError('transcription failed', e);
      await this.repos?.audio.setTranscript(job.audioId, '', 'failed').catch(() => {});
    } finally {
      this.processing = false;
      void this.processNext();
    }
  }
}

export const transcriptionQueue = new TranscriptionQueue();
