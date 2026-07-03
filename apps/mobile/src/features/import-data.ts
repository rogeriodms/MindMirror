import type {
  DailyPeriod,
  EntryType,
  GoalStatus,
  InsightEvidence,
  InsightType,
  JournalPeriod,
  JournalTag,
  MetricSource,
  SummaryPeriod,
  WellbeingIndices,
} from '@mindmirror/core';
import type { Repositories } from '../repositories';
import { generateId } from '../utils/uuid';

export interface ImportOptions {
  replaceExisting?: boolean;
  allowRedacted?: boolean;
}

export interface ImportResult {
  settings: number;
  dailyEntries: number;
  journalEntries: number;
  metrics: number;
  insights: number;
  summaries: number;
  audioEntries: number;
  healthSnapshots: number;
  skipped: number;
}

type JsonObject = Record<string, unknown>;

const REDACTED_MARKERS = new Set([
  '[redigido]',
  '[conteúdo redigido na exportação]',
  '[conteúdo redigido]',
]);

const RESTORE_TABLES = [
  'journal_tags',
  'journal_entries',
  'audio_entries',
  'health_snapshots',
  'insights',
  'summaries',
  'emotional_metrics',
  'daily_goals',
  'daily_entries',
  'notification_log',
];

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asArray(value: unknown): JsonObject[] {
  return Array.isArray(value) ? value.filter(isObject) : [];
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asNullableString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asNullableNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function isRedacted(value: unknown): boolean {
  return typeof value === 'string' && REDACTED_MARKERS.has(value);
}

export async function importMindMirrorData(
  repos: Repositories,
  rawJson: string,
  options: ImportOptions = {},
): Promise<ImportResult> {
  const payload = JSON.parse(rawJson) as unknown;
  if (!isObject(payload)) {
    throw new Error('Invalid MindMirror export');
  }

  const result: ImportResult = {
    settings: 0,
    dailyEntries: 0,
    journalEntries: 0,
    metrics: 0,
    insights: 0,
    summaries: 0,
    audioEntries: 0,
    healthSnapshots: 0,
    skipped: 0,
  };

  if (options.replaceExisting) {
    for (const table of RESTORE_TABLES) {
      await repos.db.execAsync(`DELETE FROM ${table}`);
    }
  }

  const settings = isObject(payload.settings) ? payload.settings : null;
  if (settings) {
    for (const [key, value] of Object.entries(settings)) {
      if (value !== undefined) {
        await repos.settings.set(key as never, value as never);
        result.settings++;
      }
    }
  }

  await repos.db.execAsync('BEGIN');
  try {
    for (const entry of asArray(payload.dailyEntries)) {
      const content = entry.content;
      if (isRedacted(content) && !options.allowRedacted) {
        result.skipped++;
        continue;
      }
      const id = asString(entry.id, generateId());
      const now = new Date().toISOString();
      await repos.db.runAsync(
        `INSERT OR REPLACE INTO daily_entries (id, date, period, content, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          id,
          asString(entry.date),
          asString(entry.period, 'morning') as DailyPeriod,
          JSON.stringify(content ?? {}),
          asString(entry.createdAt, now),
          asString(entry.updatedAt, now),
        ],
      );
      result.dailyEntries++;
    }

    for (const entry of asArray(payload.journalEntries)) {
      const body = entry.body;
      if (isRedacted(body) && !options.allowRedacted) {
        result.skipped++;
        continue;
      }
      const id = asString(entry.id, generateId());
      const now = new Date().toISOString();
      await repos.db.runAsync(
        `INSERT OR REPLACE INTO journal_entries (id, date, period, body, entry_type, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          asString(entry.date),
          asString(entry.period, 'evening') as JournalPeriod,
          asString(body),
          asString(entry.entryType, 'free') as EntryType,
          asString(entry.createdAt, now),
          asString(entry.updatedAt, now),
        ],
      );
      await repos.db.runAsync('DELETE FROM journal_tags WHERE entry_id = ?', [id]);
      for (const tag of Array.isArray(entry.tags) ? entry.tags : []) {
        await repos.db.runAsync(
          'INSERT INTO journal_tags (id, entry_id, tag) VALUES (?, ?, ?)',
          [generateId(), id, tag as JournalTag],
        );
      }
      try {
        await repos.db.runAsync('DELETE FROM journal_entries_fts WHERE entry_id = ?', [id]);
        await repos.db.runAsync('INSERT INTO journal_entries_fts(entry_id, body) VALUES (?, ?)', [id, asString(body)]);
      } catch {
        // FTS is optional on some SQLite builds.
      }
      result.journalEntries++;
    }

    for (const metric of asArray(payload.emotionalMetrics)) {
      await repos.db.runAsync(
        `INSERT OR REPLACE INTO emotional_metrics
         (id, entry_id, date, mood, anxiety, stress, energy, sleep_quality, source, recorded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          asString(metric.id, generateId()),
          asNullableString(metric.entryId),
          asString(metric.date),
          asNumber(metric.mood, 5),
          asNumber(metric.anxiety, 5),
          asNumber(metric.stress, 5),
          asNumber(metric.energy, 5),
          asNullableNumber(metric.sleepQuality),
          asString(metric.source, 'manual') as MetricSource,
          asString(metric.recordedAt, new Date().toISOString()),
        ],
      );
      result.metrics++;
    }

    for (const insight of asArray(payload.insights)) {
      await repos.db.runAsync(
        `INSERT OR REPLACE INTO insights
         (id, type, content, confidence, evidence, entry_ids, date_range_start, date_range_end, dismissed, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          asString(insight.id, generateId()),
          asString(insight.type, 'suggestion') as InsightType,
          asString(insight.content),
          asNumber(insight.confidence, 0.5),
          JSON.stringify((Array.isArray(insight.evidence) ? insight.evidence : []) as InsightEvidence[]),
          JSON.stringify(Array.isArray(insight.entryIds) ? insight.entryIds : []),
          asNullableString(insight.dateRangeStart),
          asNullableString(insight.dateRangeEnd),
          insight.dismissed === true ? 1 : 0,
          asString(insight.createdAt, new Date().toISOString()),
        ],
      );
      result.insights++;
    }

    const latestSummary = payload.latestSummary;
    const summaries = [
      ...asArray(payload.summaries),
      ...(isObject(latestSummary) ? [latestSummary] : []),
    ];
    for (const summary of summaries) {
      await repos.db.runAsync(
        `INSERT OR REPLACE INTO summaries (id, period_type, period_start, period_end, content, indices, locale, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          asString(summary.id, generateId()),
          asString(summary.periodType, 'weekly') as SummaryPeriod,
          asString(summary.periodStart),
          asString(summary.periodEnd),
          asString(summary.content),
          JSON.stringify((summary.indices ?? {}) as WellbeingIndices),
          asString(summary.locale, 'pt-BR'),
          asString(summary.createdAt, new Date().toISOString()),
        ],
      );
      result.summaries++;
    }

    for (const audio of asArray(payload.audioEntries)) {
      const transcript = audio.transcript;
      await repos.db.runAsync(
        `INSERT OR REPLACE INTO audio_entries
         (id, journal_entry_id, file_path, duration_seconds, transcript, transcription_status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          asString(audio.id, generateId()),
          asNullableString(audio.journalEntryId),
          asString(audio.filePath),
          asNumber(audio.durationSeconds),
          isRedacted(transcript) && !options.allowRedacted ? null : asNullableString(transcript),
          asString(audio.transcriptionStatus, 'pending'),
          asString(audio.createdAt, new Date().toISOString()),
        ],
      );
      result.audioEntries++;
    }

    for (const health of asArray(payload.healthSnapshots)) {
      await repos.db.runAsync(
        `INSERT OR REPLACE INTO health_snapshots
         (id, date, sleep_hours, steps, active_minutes, source, synced_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          asString(health.id, generateId()),
          asString(health.date),
          asNullableNumber(health.sleepHours),
          asNullableNumber(health.steps),
          asNullableNumber(health.activeMinutes),
          asString(health.source, 'import'),
          asString(health.syncedAt, new Date().toISOString()),
        ],
      );
      result.healthSnapshots++;
    }

    await repos.db.execAsync('COMMIT');
    return result;
  } catch (e) {
    await repos.db.execAsync('ROLLBACK');
    throw e;
  }
}
