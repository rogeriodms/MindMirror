import type * as SQLite from 'expo-sqlite';
import type { DailyGoal, GoalStatus } from '@mindmirror/core';
import { generateId } from '../utils/uuid';

interface GoalRow {
  id: string;
  date: string;
  text: string;
  status: GoalStatus;
  created_at: string;
  updated_at: string;
}

function mapRow(row: GoalRow): DailyGoal {
  return {
    id: row.id,
    date: row.date,
    text: row.text,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class DailyGoalRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async upsert(date: string, text: string): Promise<DailyGoal> {
    const existing = await this.getByDate(date);
    const now = new Date().toISOString();
    if (existing) {
      await this.db.runAsync(
        'UPDATE daily_goals SET text = ?, updated_at = ? WHERE id = ?',
        [text, now, existing.id],
      );
      return { ...existing, text, updatedAt: now };
    }
    const id = generateId();
    await this.db.runAsync(
      `INSERT INTO daily_goals (id, date, text, status, created_at, updated_at)
       VALUES (?, ?, ?, 'pending', ?, ?)`,
      [id, date, text, now, now],
    );
    return { id, date, text, status: 'pending', createdAt: now, updatedAt: now };
  }

  async updateStatus(date: string, status: GoalStatus): Promise<void> {
    const now = new Date().toISOString();
    await this.db.runAsync(
      'UPDATE daily_goals SET status = ?, updated_at = ? WHERE date = ?',
      [status, now, date],
    );
  }

  async getByDate(date: string): Promise<DailyGoal | null> {
    const row = await this.db.getFirstAsync<GoalRow>(
      'SELECT * FROM daily_goals WHERE date = ?',
      [date],
    );
    return row ? mapRow(row) : null;
  }
}
