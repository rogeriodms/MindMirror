export const MIGRATION_V3 = `
CREATE VIRTUAL TABLE IF NOT EXISTS journal_entries_fts USING fts5(entry_id UNINDEXED, body);

INSERT INTO journal_entries_fts(entry_id, body)
SELECT id, body FROM journal_entries
WHERE id NOT IN (SELECT entry_id FROM journal_entries_fts);
`;
