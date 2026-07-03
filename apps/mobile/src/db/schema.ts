export const MIGRATION_V1 = `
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
  source TEXT NOT NULL DEFAULT 'manual',
  recorded_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_emotional_metrics_date ON emotional_metrics(date);

CREATE TABLE IF NOT EXISTS daily_goals (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL UNIQUE,
  text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL,
  period TEXT NOT NULL,
  body TEXT NOT NULL,
  entry_type TEXT NOT NULL DEFAULT 'free',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(date);

CREATE TABLE IF NOT EXISTS journal_tags (
  id TEXT PRIMARY KEY NOT NULL,
  entry_id TEXT NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  tag TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_journal_tags_entry ON journal_tags(entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_tags_tag ON journal_tags(tag);

CREATE TABLE IF NOT EXISTS user_settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notification_log (
  id TEXT PRIMARY KEY NOT NULL,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  opened INTEGER NOT NULL DEFAULT 0,
  action_taken TEXT
);

INSERT OR IGNORE INTO user_settings (key, value) VALUES ('onboarding_completed', 'false');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('morning_reminder_time', '"08:00"');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('evening_reminder_time', '"21:00"');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('notifications_enabled', 'true');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('biometric_lock', 'false');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('locale_mode', '"device"');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('locale', '"pt-BR"');
`;
