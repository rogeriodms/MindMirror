import { describe, it, expect } from 'vitest';
import type { Repositories } from '../repositories';
import { createTestDatabase } from './helpers/mock-sqlite';
import { SettingsRepository } from '../repositories/settings-repository';
import { DailyEntryRepository } from '../repositories/daily-entry-repository';
import { EmotionalMetricsRepository } from '../repositories/emotional-metrics-repository';
import { DailyGoalRepository } from '../repositories/daily-goal-repository';
import { JournalRepository } from '../repositories/journal-repository';
import { HomeRepository } from '../repositories/home-repository';
import { DashboardRepository } from '../repositories/dashboard-repository';
import { InsightsRepository } from '../repositories/insights-repository';
import { SummariesRepository } from '../repositories/summaries-repository';
import { HealthSnapshotsRepository } from '../repositories/health-snapshots-repository';
import { AudioRepository } from '../repositories/audio-repository';
import { EmbeddingsRepository } from '../repositories/embeddings-repository';
import { MemoriesRepository } from '../repositories/memories-repository';
import { importMindMirrorData } from '../features/import-data';
import { AnalysisQueue } from '../ai/analysis-queue';
import type { AiModelStatus, LocalAiProvider } from '../ai/local-ai-provider';
import { TranscriptionQueue } from '../ai/transcription-queue';
import type { Transcriber } from '../ai/transcriber';

async function createRepos(): Promise<Repositories> {
  const db = await createTestDatabase();
  return {
    db: db as never,
    settings: new SettingsRepository(db as never),
    dailyEntries: new DailyEntryRepository(db as never),
    emotionalMetrics: new EmotionalMetricsRepository(db as never),
    dailyGoals: new DailyGoalRepository(db as never),
    journal: new JournalRepository(db as never),
    home: new HomeRepository(db as never),
    dashboard: new DashboardRepository(db as never),
    insights: new InsightsRepository(db as never),
    summaries: new SummariesRepository(db as never),
    healthSnapshots: new HealthSnapshotsRepository(db as never),
    audio: new AudioRepository(db as never),
    embeddings: new EmbeddingsRepository(db as never),
    memories: new MemoriesRepository(db as never),
  };
}

describe('backup import', () => {
  it('restores exported journal, metrics, insights, audio and health data', async () => {
    const repos = await createRepos();
    const payload = {
      settings: { locale: 'en', localeMode: 'manual' },
      journalEntries: [
        {
          id: 'j1',
          date: '2026-07-01',
          period: 'evening',
          body: 'Restored entry',
          entryType: 'free',
          tags: ['work'],
          createdAt: '2026-07-01T10:00:00.000Z',
          updatedAt: '2026-07-01T10:00:00.000Z',
        },
      ],
      emotionalMetrics: [
        {
          id: 'm1',
          entryId: 'j1',
          date: '2026-07-01',
          mood: 6,
          anxiety: 4,
          stress: 5,
          energy: 7,
          sleepQuality: 6,
          source: 'manual',
          recordedAt: '2026-07-01T10:00:00.000Z',
        },
      ],
      insights: [
        {
          id: 'i1',
          type: 'suggestion',
          content: 'Insight seguro',
          confidence: 0.7,
          evidence: [{ entryId: 'j1', excerpt: '[redacted]', date: '2026-07-01' }],
          entryIds: ['j1'],
          dismissed: false,
          createdAt: '2026-07-01T10:00:00.000Z',
        },
      ],
      audioEntries: [
        {
          id: 'a1',
          journalEntryId: 'j1',
          filePath: 'file:///audio.m4a',
          durationSeconds: 12,
          transcript: 'Restored transcript',
          transcriptionStatus: 'done',
          createdAt: '2026-07-01T10:00:00.000Z',
        },
      ],
      healthSnapshots: [
        {
          id: 'h1',
          date: '2026-07-01',
          sleepHours: 6.5,
          steps: 7000,
          activeMinutes: 30,
          source: 'health_connect',
          syncedAt: '2026-07-01T10:00:00.000Z',
        },
      ],
    };

    const result = await importMindMirrorData(repos, JSON.stringify(payload), { replaceExisting: true });

    expect(result.journalEntries).toBe(1);
    expect(result.metrics).toBe(1);
    expect(result.insights).toBe(1);
    expect(result.audioEntries).toBe(1);
    expect(result.healthSnapshots).toBe(1);
    expect((await repos.settings.getAll()).locale).toBe('en');
    expect(await repos.journal.getById('j1')).toMatchObject({ body: 'Restored entry' });
    expect(await repos.audio.getById('a1')).toMatchObject({ transcript: 'Restored transcript' });
  });

  it('skips redacted journal bodies by default', async () => {
    const repos = await createRepos();
    const result = await importMindMirrorData(
      repos,
      JSON.stringify({ journalEntries: [{ id: 'r1', body: '[redigido]', date: '2026-07-01' }] }),
    );

    expect(result.skipped).toBe(1);
    expect(await repos.journal.getById('r1')).toBeNull();
  });
});

describe('transcription plumbing', () => {
  it('updates audio transcript, journal body and enqueues analysis when transcriber is ready', async () => {
    const repos = await createRepos();
    const entry = await repos.journal.create('2026-07-01', 'evening', '[pending]', [], 'audio_transcript');
    const audio = await repos.audio.create('file:///voice.m4a', 10);
    await repos.audio.linkJournalEntry(audio.id, entry.id);

    const queue = new TranscriptionQueue();
    queue.setRepositories(repos);
    const transcriber: Transcriber = {
      isReady: async () => true,
      transcribe: async (_path, _locale, durationSeconds) => ({
        transcript: 'Transcrição local simulada',
        confidence: 0.9,
        language: 'pt-BR',
      }),
    };
    queue.setTranscriber(transcriber);

    queue.enqueue(audio.id, 'pt-BR');
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(await repos.audio.getById(audio.id)).toMatchObject({
      transcript: 'Transcrição local simulada',
      transcriptionStatus: 'done',
    });
    expect(await repos.journal.getById(entry.id)).toMatchObject({ body: 'Transcrição local simulada' });
  });
});

describe('analysis insight safety', () => {
  it('persists validated insight with redacted evidence and fallback confidence', async () => {
    const repos = await createRepos();
    const queue = new AnalysisQueue();
    const provider: LocalAiProvider = {
      isReady: async () => false,
      getStatus: async (): Promise<AiModelStatus> => ({
        mode: 'reflective',
        ready: true,
        modelName: 'test',
        diskSpaceMb: null,
        version: null,
        fallbackActive: true,
      }),
      analyzeEntry: async () => ({
        summary: 'Um insight reflexivo e seguro.',
        emotions: ['reflection'],
        suggestions: ['O que se repete aqui?'],
      }),
    };
    queue.setProvider(provider);
    queue.setRepositories(repos);

    const completed = new Promise<void>((resolve) => {
      queue.onComplete(() => resolve());
    });
    queue.enqueue('entry-1', 'texto sensível do diário', 'pt-BR');
    await completed;

    const insights = await repos.insights.listRecent(10);
    expect(insights[0].confidence).toBe(0.55);
    expect(insights[0].evidence[0].excerpt).not.toBe('[redacted]');
    expect(insights[0].content.length).toBeGreaterThan(0);
  });
});
