import type * as SQLite from 'expo-sqlite';
import type {
  DailyEntry,
  DailyPeriod,
  EveningContent,
  MorningContent,
} from '@mindmirror/core';
import { generateId } from '../utils/uuid';

interface DailyEntryRow {
  id: string;
  date: string;
  period: DailyPeriod;
  content: string;
  created_at: string;
  updated_at: string;
}

function mapRow(row: DailyEntryRow): DailyEntry {
  return {
    id: row.id,
    date: row.date,
    period: row.period,
    content: JSON.parse(row.content),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class DailyEntryRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async upsert(
    date: string,
    period: DailyPeriod,
    content: MorningContent | EveningContent,
  ): Promise<DailyEntry> {
    const existing = await this.getByDateAndPeriod(date, period);
    const now = new Date().toISOString();
    if (existing) {
      await this.db.runAsync(
        'UPDATE daily_entries SET content = ?, updated_at = ? WHERE id = ?',
        [JSON.stringify(content), now, existing.id],
      );
      return { ...existing, content, updatedAt: now };
    }
    const id = generateId();
    await this.db.runAsync(
      `INSERT INTO daily_entries (id, date, period, content, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, date, period, JSON.stringify(content), now, now],
    );
    return { id, date, period, content, createdAt: now, updatedAt: now };
  }

  async getByDateAndPeriod(date: string, period: DailyPeriod): Promise<DailyEntry | null> {
    const row = await this.db.getFirstAsync<DailyEntryRow>(
      'SELECT * FROM daily_entries WHERE date = ? AND period = ?',
      [date, period],
    );
    return row ? mapRow(row) : null;
  }

  async listRecent(limit = 30): Promise<DailyEntry[]> {
    const rows = await this.db.getAllAsync<DailyEntryRow>(
      'SELECT * FROM daily_entries ORDER BY date DESC, period ASC LIMIT ?',
      [limit],
    );
    return rows.map(mapRow);
  }
}
