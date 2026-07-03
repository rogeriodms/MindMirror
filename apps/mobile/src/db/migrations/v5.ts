export const MIGRATION_V5 = `
CREATE TABLE IF NOT EXISTS entry_embeddings (
  id TEXT PRIMARY KEY NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('journal', 'daily', 'summary', 'memory')),
  source_id TEXT NOT NULL,
  embedding BLOB NOT NULL,
  model_version TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_entry_embeddings_source ON entry_embeddings(source_type, source_id);

CREATE TABLE IF NOT EXISTS consolidated_memories (
  id TEXT PRIMARY KEY NOT NULL,
  memory_type TEXT NOT NULL CHECK (memory_type IN ('episodic', 'semantic', 'pattern', 'strategy')),
  content TEXT NOT NULL,
  metadata TEXT NOT NULL DEFAULT '{}',
  embedding_id TEXT,
  consolidated_at TEXT NOT NULL,
  valid_until TEXT
);
`;
