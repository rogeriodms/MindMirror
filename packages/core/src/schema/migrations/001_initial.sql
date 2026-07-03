-- MindMirror schema v1

CREATE TABLE IF NOT EXISTS schema_meta (
  version INTEGER NOT NULL,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_entries (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('morning', 'evening')),
  content TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (date, period)
);

CREATE TABLE IF NOT EXISTS emotional_metrics (
  id TEXT PRIMARY KEY NOT NULL,
  entry_id TEXT REFERENCES daily_entries(id) ON DELETE SET NULL,
  date TEXT NOT NULL,
  mood INTEGER NOT NULL CHECK (mood BETWEEN 0 AND 10),
  anxiety INTEGER NOT NULL CHECK (anxiety BETWEEN 0 AND 10),
  stress INTEGER NOT NULL CHECK (stress BETWEEN 0 AND 10),
  energy INTEGER NOT NULL CHECK (energy BETWEEN 0 AND 10),
  sleep_quality INTEGER CHECK (sleep_quality BETWEEN 0 AND 10),
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'watch', 'audio_analysis')),
  recorded_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_emotional_metrics_date ON emotional_metrics(date);
CREATE INDEX IF NOT EXISTS idx_emotional_metrics_entry ON emotional_metrics(entry_id);

CREATE TABLE IF NOT EXISTS daily_goals (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL UNIQUE,
  text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done', 'partial', 'not_done')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('morning', 'afternoon', 'evening')),
  body TEXT NOT NULL,
  entry_type TEXT NOT NULL DEFAULT 'free' CHECK (entry_type IN ('free', 'event', 'audio_transcript')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(date);

CREATE VIRTUAL TABLE IF NOT EXISTS journal_entries_fts USING fts5(
  body,
  content='journal_entries',
  content_rowid='rowid'
);

CREATE TABLE IF NOT EXISTS journal_tags (
  id TEXT PRIMARY KEY NOT NULL,
  entry_id TEXT NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  tag TEXT NOT NULL CHECK (tag IN ('work', 'family', 'training', 'study', 'financial', 'relationship', 'health', 'leisure', 'other'))
);

CREATE INDEX IF NOT EXISTS idx_journal_tags_entry ON journal_tags(entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_tags_tag ON journal_tags(tag);

CREATE TABLE IF NOT EXISTS audio_entries (
  id TEXT PRIMARY KEY NOT NULL,
  journal_entry_id TEXT REFERENCES journal_entries(id) ON DELETE SET NULL,
  file_path TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL,
  transcript TEXT,
  transcription_status TEXT NOT NULL DEFAULT 'pending' CHECK (transcription_status IN ('pending', 'done', 'failed')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS photo_entries (
  id TEXT PRIMARY KEY NOT NULL,
  journal_entry_id TEXT REFERENCES journal_entries(id) ON DELETE SET NULL,
  file_path TEXT NOT NULL,
  caption TEXT,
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
  source TEXT NOT NULL CHECK (source IN ('healthkit', 'health_connect', 'manual')),
  synced_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_health_snapshots_date ON health_snapshots(date);

CREATE TABLE IF NOT EXISTS insights (
  id TEXT PRIMARY KEY NOT NULL,
  type TEXT NOT NULL,
  content TEXT NOT NULL,
  confidence REAL NOT NULL CHECK (confidence BETWEEN 0 AND 1),
  evidence TEXT NOT NULL DEFAULT '[]',
  entry_ids TEXT NOT NULL DEFAULT '[]',
  date_range_start TEXT,
  date_range_end TEXT,
  dismissed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS summaries (
  id TEXT PRIMARY KEY NOT NULL,
  period_type TEXT NOT NULL CHECK (period_type IN ('daily', 'weekly', 'monthly', 'yearly')),
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL,
  content TEXT NOT NULL,
  indices TEXT NOT NULL DEFAULT '{}',
  locale TEXT NOT NULL DEFAULT 'pt-BR',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS consolidated_memories (
  id TEXT PRIMARY KEY NOT NULL,
  memory_type TEXT NOT NULL CHECK (memory_type IN ('episodic', 'semantic', 'pattern', 'strategy')),
  content TEXT NOT NULL,
  metadata TEXT NOT NULL DEFAULT '{}',
  embedding_id TEXT,
  consolidated_at TEXT NOT NULL,
  valid_until TEXT
);

CREATE TABLE IF NOT EXISTS entry_embeddings (
  id TEXT PRIMARY KEY NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('journal', 'daily', 'summary', 'memory')),
  source_id TEXT NOT NULL,
  embedding BLOB NOT NULL,
  model_version TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_entry_embeddings_source ON entry_embeddings(source_type, source_id);

CREATE TABLE IF NOT EXISTS user_settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notification_log (
  id TEXT PRIMARY KEY NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('morning', 'evening', 'smart')),
  message TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  opened INTEGER NOT NULL DEFAULT 0,
  action_taken TEXT
);

-- Defaults
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('onboarding_completed', 'false');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('morning_reminder_time', '"08:00"');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('evening_reminder_time', '"21:00"');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('notifications_enabled', 'true');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('biometric_lock', 'false');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('locale_mode', '"device"');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('locale', '"pt-BR"');

INSERT INTO schema_meta (version, applied_at) VALUES (1, datetime('now'));
