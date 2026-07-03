import type * as SQLite from 'expo-sqlite';
import type { EmotionalMetrics, MetricSource } from '@mindmirror/core';
import { generateId } from '../utils/uuid';

interface MetricsRow {
  id: string;
  entry_id: string | null;
  date: string;
  mood: number;
  anxiety: number;
  stress: number;
  energy: number;
  sleep_quality: number | null;
  source: MetricSource;
  recorded_at: string;
}

function mapRow(row: MetricsRow): EmotionalMetrics {
  return {
    id: row.id,
    entryId: row.entry_id ?? undefined,
    date: row.date,
    mood: row.mood,
    anxiety: row.anxiety,
    stress: row.stress,
    energy: row.energy,
    sleepQuality: row.sleep_quality ?? undefined,
    source: row.source,
    recordedAt: row.recorded_at,
  };
}

export interface MetricsInput {
  date: string;
  mood: number;
  anxiety: number;
  stress: number;
  energy: number;
  sleepQuality?: number;
  entryId?: string;
  source?: MetricSource;
}

export class EmotionalMetricsRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async save(input: MetricsInput): Promise<EmotionalMetrics> {
    const id = generateId();
    const now = new Date().toISOString();
    await this.db.runAsync(
      `INSERT INTO emotional_metrics
       (id, entry_id, date, mood, anxiety, stress, energy, sleep_quality, source, recorded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.entryId ?? null,
        input.date,
        input.mood,
        input.anxiety,
        input.stress,
        input.energy,
        input.sleepQuality ?? null,
        input.source ?? 'manual',
        now,
      ],
    );
    return mapRow({
      id,
      entry_id: input.entryId ?? null,
      date: input.date,
      mood: input.mood,
      anxiety: input.anxiety,
      stress: input.stress,
      energy: input.energy,
      sleep_quality: input.sleepQuality ?? null,
      source: input.source ?? 'manual',
      recorded_at: now,
    });
  }

  async getByDateRange(from: string, to: string): Promise<EmotionalMetrics[]> {
    const rows = await this.db.getAllAsync<MetricsRow>(
      'SELECT * FROM emotional_metrics WHERE date >= ? AND date <= ? ORDER BY date ASC',
      [from, to],
    );
    return rows.map(mapRow);
  }

  async getLatestByDate(date: string): Promise<EmotionalMetrics | null> {
    const row = await this.db.getFirstAsync<MetricsRow>(
      'SELECT * FROM emotional_metrics WHERE date = ? ORDER BY recorded_at DESC LIMIT 1',
      [date],
    );
    return row ? mapRow(row) : null;
  }

  async getAverages(from: string, to: string): Promise<{
    mood: number;
    anxiety: number;
    energy: number;
    sleep: number;
  }> {
    const row = await this.db.getFirstAsync<{
      mood: number;
      anxiety: number;
      energy: number;
      sleep: number;
    }>(
      `SELECT
        AVG(mood) as mood,
        AVG(anxiety) as anxiety,
        AVG(energy) as energy,
        AVG(COALESCE(sleep_quality, 0)) as sleep
       FROM emotional_metrics WHERE date >= ? AND date <= ?`,
      [from, to],
    );
    return {
      mood: row?.mood ?? 0,
      anxiety: row?.anxiety ?? 0,
      energy: row?.energy ?? 0,
      sleep: row?.sleep ?? 0,
    };
  }
}
