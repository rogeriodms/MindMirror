export const MIGRATION_V2 = `
CREATE TABLE IF NOT EXISTS insights (
  id TEXT PRIMARY KEY NOT NULL,
  type TEXT NOT NULL,
  content TEXT NOT NULL,
  confidence REAL NOT NULL DEFAULT 0.5,
  evidence TEXT NOT NULL DEFAULT '[]',
  entry_ids TEXT NOT NULL DEFAULT '[]',
  date_range_start TEXT,
  date_range_end TEXT,
  dismissed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS summaries (
  id TEXT PRIMARY KEY NOT NULL,
  period_type TEXT NOT NULL,
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL,
  content TEXT NOT NULL,
  indices TEXT NOT NULL DEFAULT '{}',
  locale TEXT NOT NULL DEFAULT 'pt-BR',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audio_entries (
  id TEXT PRIMARY KEY NOT NULL,
  journal_entry_id TEXT,
  file_path TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  transcript TEXT,
  transcription_status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS health_snapshots (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL,
  sleep_hours REAL,
  sleep_start TEXT,
  sleep_end TEXT,
  steps INTEGER,
  active_minutes INTEGER,
  resting_hr INTEGER,
  avg_hr INTEGER,
  workouts TEXT,
  source TEXT NOT NULL DEFAULT 'manual',
  synced_at TEXT NOT NULL
);

INSERT OR IGNORE INTO user_settings (key, value) VALUES ('ai_mode', '"mock"');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('pin_enabled', 'false');
`;
