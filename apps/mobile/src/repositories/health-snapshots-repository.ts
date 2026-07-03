import type * as SQLite from 'expo-sqlite';
import { generateId } from '../utils/uuid';

export interface HealthSnapshot {
  id: string;
  date: string;
  sleepHours: number | null;
  steps: number | null;
  activeMinutes: number | null;
  source: string;
  syncedAt: string;
}

interface HealthRow {
  id: string;
  date: string;
  sleep_hours: number | null;
  steps: number | null;
  active_minutes: number | null;
  source: string;
  synced_at: string;
}

function mapRow(row: HealthRow): HealthSnapshot {
  return {
    id: row.id,
    date: row.date,
    sleepHours: row.sleep_hours,
    steps: row.steps,
    activeMinutes: row.active_minutes,
    source: row.source,
    syncedAt: row.synced_at,
  };
}

export class HealthSnapshotsRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async upsert(snapshot: Omit<HealthSnapshot, 'id' | 'syncedAt'> & { id?: string }): Promise<HealthSnapshot> {
    const id = snapshot.id ?? generateId();
    const syncedAt = new Date().toISOString();
    const existing = await this.getByDate(snapshot.date);
    if (existing) {
      await this.db.runAsync(
        `UPDATE health_snapshots SET sleep_hours = ?, steps = ?, active_minutes = ?, source = ?, synced_at = ? WHERE id = ?`,
        [snapshot.sleepHours, snapshot.steps, snapshot.activeMinutes, snapshot.source, syncedAt, existing.id],
      );
      return { ...existing, ...snapshot, syncedAt };
    }
    await this.db.runAsync(
      `INSERT INTO health_snapshots (id, date, sleep_hours, steps, active_minutes, source, synced_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, snapshot.date, snapshot.sleepHours, snapshot.steps, snapshot.activeMinutes, snapshot.source, syncedAt],
    );
    return { id, ...snapshot, syncedAt };
  }

  async getByDate(date: string): Promise<HealthSnapshot | null> {
    const row = await this.db.getFirstAsync<HealthRow>(
      'SELECT * FROM health_snapshots WHERE date = ?',
      [date],
    );
    return row ? mapRow(row) : null;
  }

  async getByDateRange(from: string, to: string): Promise<HealthSnapshot[]> {
    const rows = await this.db.getAllAsync<HealthRow>(
      'SELECT * FROM health_snapshots WHERE date >= ? AND date <= ? ORDER BY date ASC',
      [from, to],
    );
    return rows.map(mapRow);
  }
}
