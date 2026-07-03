import type * as SQLite from 'expo-sqlite';
import type { Summary, SummaryPeriod, WellbeingIndices } from '@mindmirror/core';
import { generateId } from '../utils/uuid';

interface SummaryRow {
  id: string;
  period_type: SummaryPeriod;
  period_start: string;
  period_end: string;
  content: string;
  indices: string;
  locale: string;
  created_at: string;
}

function mapRow(row: SummaryRow): Summary {
  return {
    id: row.id,
    periodType: row.period_type,
    periodStart: row.period_start,
    periodEnd: row.period_end,
    content: row.content,
    indices: JSON.parse(row.indices) as WellbeingIndices,
    locale: row.locale,
    createdAt: row.created_at,
  };
}

export class SummariesRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async upsert(input: {
    periodType: SummaryPeriod;
    periodStart: string;
    periodEnd: string;
    content: string;
    indices: WellbeingIndices;
    locale: string;
  }): Promise<Summary> {
    const existing = await this.db.getFirstAsync<SummaryRow>(
      'SELECT * FROM summaries WHERE period_type = ? AND period_start = ? AND period_end = ?',
      [input.periodType, input.periodStart, input.periodEnd],
    );
    const now = new Date().toISOString();
    if (existing) {
      await this.db.runAsync(
        'UPDATE summaries SET content = ?, indices = ?, locale = ?, created_at = ? WHERE id = ?',
        [input.content, JSON.stringify(input.indices), input.locale, now, existing.id],
      );
      return mapRow({ ...existing, content: input.content, indices: JSON.stringify(input.indices), locale: input.locale, created_at: now });
    }
    const id = generateId();
    await this.db.runAsync(
      `INSERT INTO summaries (id, period_type, period_start, period_end, content, indices, locale, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, input.periodType, input.periodStart, input.periodEnd, input.content, JSON.stringify(input.indices), input.locale, now],
    );
    return mapRow({
      id,
      period_type: input.periodType,
      period_start: input.periodStart,
      period_end: input.periodEnd,
      content: input.content,
      indices: JSON.stringify(input.indices),
      locale: input.locale,
      created_at: now,
    });
  }

  async getLatest(periodType: SummaryPeriod): Promise<Summary | null> {
    const row = await this.db.getFirstAsync<SummaryRow>(
      'SELECT * FROM summaries WHERE period_type = ? ORDER BY created_at DESC LIMIT 1',
      [periodType],
    );
    return row ? mapRow(row) : null;
  }
}
