import * as SQLite from 'expo-sqlite';
import { MIGRATIONS } from './migrations';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  dbInstance = await SQLite.openDatabaseAsync('mindmirror.db');
  await runMigrations(dbInstance);
  return dbInstance;
}

async function getCurrentVersion(db: SQLite.SQLiteDatabase): Promise<number> {
  try {
    const row = await db.getFirstAsync<{ version: number }>(
      'SELECT version FROM schema_meta ORDER BY version DESC LIMIT 1',
    );
    return row?.version ?? 0;
  } catch {
    return 0;
  }
}

async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  const current = await getCurrentVersion(db);

  for (const migration of MIGRATIONS) {
    if (migration.version <= current) continue;

    const statements = migration.sql
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    await db.execAsync('BEGIN');
    try {
      for (const stmt of statements) {
        await db.execAsync(stmt);
      }
      if (migration.version === 1) {
        await db.runAsync(
          "INSERT INTO schema_meta (version, applied_at) VALUES (1, datetime('now'))",
        );
      } else {
        await db.runAsync(
          "INSERT INTO schema_meta (version, applied_at) VALUES (?, datetime('now'))",
          [migration.version],
        );
      }
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  }
}

export function clearDatabaseCache(): void {
  dbInstance = null;
}

export async function wipeAllData(db: SQLite.SQLiteDatabase): Promise<void> {
  const tables = [
    'journal_tags',
    'journal_entries',
    'audio_entries',
    'health_snapshots',
    'insights',
    'summaries',
    'entry_embeddings',
    'consolidated_memories',
    'emotional_metrics',
    'daily_goals',
    'daily_entries',
    'notification_log',
  ];
  await db.execAsync('BEGIN');
  for (const table of tables) {
    try {
      await db.execAsync(`DELETE FROM ${table}`);
    } catch {
      // table may not exist on very old installs
    }
  }
  await db.runAsync(
    "UPDATE user_settings SET value = 'false' WHERE key = 'onboarding_completed'",
  );
  await db.execAsync('COMMIT');
}
