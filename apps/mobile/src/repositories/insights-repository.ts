import type * as SQLite from 'expo-sqlite';
import type { Insight, InsightEvidence, InsightType } from '@mindmirror/core';
import { generateId } from '../utils/uuid';

interface InsightRow {
  id: string;
  type: InsightType;
  content: string;
  confidence: number;
  evidence: string;
  entry_ids: string;
  date_range_start: string | null;
  date_range_end: string | null;
  dismissed: number;
  created_at: string;
}

function mapRow(row: InsightRow): Insight {
  return {
    id: row.id,
    type: row.type,
    content: row.content,
    confidence: row.confidence,
    evidence: JSON.parse(row.evidence) as InsightEvidence[],
    entryIds: JSON.parse(row.entry_ids) as string[],
    dateRangeStart: row.date_range_start ?? undefined,
    dateRangeEnd: row.date_range_end ?? undefined,
    dismissed: row.dismissed === 1,
    createdAt: row.created_at,
  };
}

export class InsightsRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async create(input: {
    type: InsightType;
    content: string;
    confidence: number;
    evidence: InsightEvidence[];
    entryIds: string[];
    dateRangeStart?: string;
    dateRangeEnd?: string;
  }): Promise<Insight> {
    const id = generateId();
    const now = new Date().toISOString();
    await this.db.runAsync(
      `INSERT INTO insights (id, type, content, confidence, evidence, entry_ids, date_range_start, date_range_end, dismissed, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      [
        id,
        input.type,
        input.content,
        input.confidence,
        JSON.stringify(input.evidence),
        JSON.stringify(input.entryIds),
        input.dateRangeStart ?? null,
        input.dateRangeEnd ?? null,
        now,
      ],
    );
    return mapRow({
      id,
      type: input.type,
      content: input.content,
      confidence: input.confidence,
      evidence: JSON.stringify(input.evidence),
      entry_ids: JSON.stringify(input.entryIds),
      date_range_start: input.dateRangeStart ?? null,
      date_range_end: input.dateRangeEnd ?? null,
      dismissed: 0,
      created_at: now,
    });
  }

  async listRecent(limit = 20): Promise<Insight[]> {
    const rows = await this.db.getAllAsync<InsightRow>(
      'SELECT * FROM insights WHERE dismissed = 0 ORDER BY created_at DESC LIMIT ?',
      [limit],
    );
    return rows.map(mapRow);
  }

  async dismiss(id: string): Promise<void> {
    await this.db.runAsync('UPDATE insights SET dismissed = 1 WHERE id = ?', [id]);
  }
}
