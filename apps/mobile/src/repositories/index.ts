import type * as SQLite from 'expo-sqlite';
import { getDatabase } from '../db/database';
import { SettingsRepository } from './settings-repository';
import { DailyEntryRepository } from './daily-entry-repository';
import { EmotionalMetricsRepository } from './emotional-metrics-repository';
import { DailyGoalRepository } from './daily-goal-repository';
import { JournalRepository } from './journal-repository';
import { HomeRepository } from './home-repository';
import { DashboardRepository } from './dashboard-repository';
import { InsightsRepository } from './insights-repository';
import { SummariesRepository } from './summaries-repository';
import { HealthSnapshotsRepository } from './health-snapshots-repository';
import { AudioRepository } from './audio-repository';
import { EmbeddingsRepository } from './embeddings-repository';
import { MemoriesRepository } from './memories-repository';

export interface Repositories {
  settings: SettingsRepository;
  dailyEntries: DailyEntryRepository;
  emotionalMetrics: EmotionalMetricsRepository;
  dailyGoals: DailyGoalRepository;
  journal: JournalRepository;
  home: HomeRepository;
  dashboard: DashboardRepository;
  insights: InsightsRepository;
  summaries: SummariesRepository;
  healthSnapshots: HealthSnapshotsRepository;
  audio: AudioRepository;
  embeddings: EmbeddingsRepository;
  memories: MemoriesRepository;
  db: SQLite.SQLiteDatabase;
}

let cached: Repositories | null = null;

export async function getRepositories(): Promise<Repositories> {
  if (cached) return cached;
  const db = await getDatabase();
  cached = {
    db,
    settings: new SettingsRepository(db),
    dailyEntries: new DailyEntryRepository(db),
    emotionalMetrics: new EmotionalMetricsRepository(db),
    dailyGoals: new DailyGoalRepository(db),
    journal: new JournalRepository(db),
    home: new HomeRepository(db),
    dashboard: new DashboardRepository(db),
    insights: new InsightsRepository(db),
    summaries: new SummariesRepository(db),
    healthSnapshots: new HealthSnapshotsRepository(db),
    audio: new AudioRepository(db),
    embeddings: new EmbeddingsRepository(db),
    memories: new MemoriesRepository(db),
  };
  return cached;
}

export function clearRepositoryCache(): void {
  cached = null;
}
