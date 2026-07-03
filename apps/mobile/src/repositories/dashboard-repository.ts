import type * as SQLite from 'expo-sqlite';
import type { DeterministicPattern, HealthCorrelation, Insight, JournalTag, Summary, WellbeingIndices } from '@mindmirror/core';
import {
  calculateWellbeingIndices,
  detectDeterministicPatterns,
  detectHealthCorrelations,
  type MetricsDayInput,
} from '@mindmirror/core';
import { daysAgo, todayDateString } from '../utils/date';
import { DailyEntryRepository } from './daily-entry-repository';
import { DailyGoalRepository } from './daily-goal-repository';
import { EmotionalMetricsRepository } from './emotional-metrics-repository';
import { HealthSnapshotsRepository } from './health-snapshots-repository';
import { HomeRepository } from './home-repository';
import { JournalRepository } from './journal-repository';
import { SummariesRepository } from './summaries-repository';
import { InsightsRepository } from './insights-repository';

export interface DailyMetricPoint {
  date: string;
  mood: number;
  anxiety: number;
  energy: number;
  sleep: number;
}

export interface DashboardData {
  periodDays: number;
  points: DailyMetricPoint[];
  avgMood: number;
  daysRecorded: number;
  streak: number;
  topTag: JournalTag | null;
  hasEnoughData: boolean;
  indices: WellbeingIndices | null;
  patterns: DeterministicPattern[];
  healthCorrelations: HealthCorrelation[];
  recentInsights: Insight[];
  weeklySummary: Summary | null;
}

export class DashboardRepository {
  private metrics: EmotionalMetricsRepository;
  private home: HomeRepository;
  private journal: JournalRepository;
  private dailyEntries: DailyEntryRepository;
  private goals: DailyGoalRepository;
  private summaries: SummariesRepository;
  private insights: InsightsRepository;
  private healthSnapshots: HealthSnapshotsRepository;

  constructor(private db: SQLite.SQLiteDatabase) {
    this.metrics = new EmotionalMetricsRepository(db);
    this.home = new HomeRepository(db);
    this.journal = new JournalRepository(db);
    this.dailyEntries = new DailyEntryRepository(db);
    this.goals = new DailyGoalRepository(db);
    this.summaries = new SummariesRepository(db);
    this.insights = new InsightsRepository(db);
    this.healthSnapshots = new HealthSnapshotsRepository(db);
  }

  async getDashboard(periodDays: 7 | 30, locale = 'pt-BR'): Promise<DashboardData> {
    const to = todayDateString();
    const from = daysAgo(to, periodDays - 1);
    const allMetrics = await this.metrics.getByDateRange(from, to);
    const healthSnapshots = await this.healthSnapshots.getByDateRange(from, to);

    const byDate = new Map<string, DailyMetricPoint & { recordedAt: string }>();
    for (const m of allMetrics) {
      const existing = byDate.get(m.date);
      if (!existing || m.recordedAt > existing.recordedAt) {
        byDate.set(m.date, {
          date: m.date,
          mood: m.mood,
          anxiety: m.anxiety,
          energy: m.energy,
          sleep: m.sleepQuality ?? 0,
          recordedAt: m.recordedAt,
        });
      }
    }

    const points = Array.from(byDate.values())
      .map(({ recordedAt: _, ...p }) => p)
      .sort((a, b) => a.date.localeCompare(b.date));

    const averages = await this.metrics.getAverages(from, to);
    const daysRecorded = await this.home.countRecordedDays(from, to);
    const streak = await this.home.computeStreak();
    const topTag = await this.journal.getTopTag(from, to);

    const metricsDays: MetricsDayInput[] = [];
    const dates = [...new Set(allMetrics.map((m) => m.date))].sort();
    for (const date of dates) {
      const morning = await this.dailyEntries.getByDateAndPeriod(date, 'morning');
      const goal = await this.goals.getByDate(date);
      metricsDays.push({
        date,
        metrics: allMetrics.filter((m) => m.date === date),
        morningDone: !!morning,
        goalStatus: goal?.status,
      });
    }

    const indices = metricsDays.length > 0 ? calculateWellbeingIndices(metricsDays) : null;
    const patterns = detectDeterministicPatterns(metricsDays);
    const healthCorrelations = detectHealthCorrelations({
      metrics: allMetrics,
      healthSnapshots: healthSnapshots.map((h) => ({
        date: h.date,
        sleepHours: h.sleepHours,
        steps: h.steps,
        activeMinutes: h.activeMinutes,
      })),
    });

    const recentInsights = await this.insights.listRecent(5);
    const weeklySummary = await this.summaries.getLatest(periodDays === 7 ? 'weekly' : 'monthly');

    return {
      periodDays,
      points,
      avgMood: averages.mood,
      daysRecorded,
      streak,
      topTag,
      hasEnoughData: daysRecorded >= 3,
      indices,
      patterns,
      healthCorrelations,
      recentInsights,
      weeklySummary,
    };
  }
}
