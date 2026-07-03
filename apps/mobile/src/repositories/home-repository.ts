import type * as SQLite from 'expo-sqlite';
import { todayDateString, daysAgo } from '../utils/date';
import { DailyEntryRepository } from './daily-entry-repository';
import { DailyGoalRepository } from './daily-goal-repository';

export interface HomeSummary {
  date: string;
  morningDone: boolean;
  eveningDone: boolean;
  goalText: string | null;
  goalStatus: string | null;
  streak: number;
}

export class HomeRepository {
  private dailyEntries: DailyEntryRepository;
  private goals: DailyGoalRepository;

  constructor(private db: SQLite.SQLiteDatabase) {
    this.dailyEntries = new DailyEntryRepository(db);
    this.goals = new DailyGoalRepository(db);
  }

  async getTodaySummary(): Promise<HomeSummary> {
    const date = todayDateString();
    const morning = await this.dailyEntries.getByDateAndPeriod(date, 'morning');
    const evening = await this.dailyEntries.getByDateAndPeriod(date, 'evening');
    const goal = await this.goals.getByDate(date);
    const streak = await this.computeStreak();

    return {
      date,
      morningDone: !!morning,
      eveningDone: !!evening,
      goalText: goal?.text ?? null,
      goalStatus: goal?.status ?? null,
      streak,
    };
  }

  async computeStreak(): Promise<number> {
    const rows = await this.db.getAllAsync<{ date: string }>(`
      SELECT DISTINCT date FROM (
        SELECT date FROM daily_entries
        UNION SELECT date FROM journal_entries
        UNION SELECT date FROM emotional_metrics
      ) ORDER BY date DESC
    `);
    if (rows.length === 0) return 0;

    let streak = 0;
    let expected = todayDateString();
    for (const row of rows) {
      if (row.date === expected) {
        streak++;
        expected = daysAgo(expected, 1);
      } else if (row.date < expected) {
        break;
      }
    }
    return streak;
  }

  async countRecordedDays(from: string, to: string): Promise<number> {
    const row = await this.db.getFirstAsync<{ cnt: number }>(`
      SELECT COUNT(DISTINCT date) as cnt FROM (
        SELECT date FROM daily_entries WHERE date >= ? AND date <= ?
        UNION SELECT date FROM journal_entries WHERE date >= ? AND date <= ?
        UNION SELECT date FROM emotional_metrics WHERE date >= ? AND date <= ?
      )
    `, [from, to, from, to, from, to]);
    return row?.cnt ?? 0;
  }
}
