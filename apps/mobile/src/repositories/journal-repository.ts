import type * as SQLite from 'expo-sqlite';
import type { EntryType, JournalEntry, JournalPeriod, JournalTag } from '@mindmirror/core';
import { generateId } from '../utils/uuid';

interface JournalRow {
  id: string;
  date: string;
  period: JournalPeriod;
  body: string;
  entry_type: EntryType;
  created_at: string;
  updated_at: string;
}

export interface JournalListItem extends JournalEntry {
  preview: string;
}

let ftsAvailable: boolean | null = null;

async function checkFts(db: SQLite.SQLiteDatabase): Promise<boolean> {
  if (ftsAvailable !== null) return ftsAvailable;
  try {
    await db.getFirstAsync('SELECT 1 FROM journal_entries_fts LIMIT 1');
    ftsAvailable = true;
  } catch {
    ftsAvailable = false;
  }
  return ftsAvailable;
}

function escapeFtsQuery(term: string): string {
  return term.replace(/[^\p{L}\p{N}\s]/gu, '').trim().split(/\s+/).filter(Boolean).map((w) => `"${w}"*`).join(' ');
}

export class JournalRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  private async indexFts(entryId: string, body: string): Promise<void> {
    if (!(await checkFts(this.db))) return;
    try {
      await this.db.runAsync('DELETE FROM journal_entries_fts WHERE entry_id = ?', [entryId]);
      await this.db.runAsync('INSERT INTO journal_entries_fts(entry_id, body) VALUES (?, ?)', [entryId, body]);
    } catch {
      ftsAvailable = false;
    }
  }

  async create(
    date: string,
    period: JournalPeriod,
    body: string,
    tags: JournalTag[],
    entryType: EntryType = 'free',
  ): Promise<JournalEntry> {
    const id = generateId();
    const now = new Date().toISOString();
    await this.db.runAsync(
      `INSERT INTO journal_entries (id, date, period, body, entry_type, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, date, period, body, entryType, now, now],
    );
    for (const tag of tags) {
      await this.db.runAsync(
        'INSERT INTO journal_tags (id, entry_id, tag) VALUES (?, ?, ?)',
        [generateId(), id, tag],
      );
    }
    await this.indexFts(id, body);
    return { id, date, period, body, entryType, tags, createdAt: now, updatedAt: now };
  }

  async getById(id: string): Promise<JournalEntry | null> {
    const row = await this.db.getFirstAsync<JournalRow>(
      'SELECT * FROM journal_entries WHERE id = ?',
      [id],
    );
    if (!row) return null;
    const tags = await this.getTags(id);
    return { ...mapRow(row), tags };
  }

  async update(id: string, body: string, tags: JournalTag[]): Promise<void> {
    const now = new Date().toISOString();
    await this.db.runAsync(
      'UPDATE journal_entries SET body = ?, updated_at = ? WHERE id = ?',
      [body, now, id],
    );
    await this.db.runAsync('DELETE FROM journal_tags WHERE entry_id = ?', [id]);
    for (const tag of tags) {
      await this.db.runAsync(
        'INSERT INTO journal_tags (id, entry_id, tag) VALUES (?, ?, ?)',
        [generateId(), id, tag],
      );
    }
    await this.indexFts(id, body);
  }

  async updateBody(id: string, body: string): Promise<void> {
    const existing = await this.getById(id);
    if (!existing) return;
    await this.update(id, body, existing.tags);
  }

  async delete(id: string): Promise<boolean> {
    const entry = await this.getById(id);
    if (!entry) return false;

    await this.db.runAsync('DELETE FROM journal_tags WHERE entry_id = ?', [id]);
    if (await checkFts(this.db)) {
      try {
        await this.db.runAsync('DELETE FROM journal_entries_fts WHERE entry_id = ?', [id]);
      } catch {
        ftsAvailable = false;
      }
    }
    try {
      await this.db.runAsync(
        'DELETE FROM entry_embeddings WHERE source_type = ? AND source_id = ?',
        ['journal', id],
      );
    } catch {
      // migration v5 may not exist on very old installs
    }
    try {
      await this.db.runAsync('DELETE FROM audio_entries WHERE journal_entry_id = ?', [id]);
    } catch {
      // audio table optional
    }
    await this.db.runAsync('DELETE FROM journal_entries WHERE id = ?', [id]);
    return true;
  }

  async list(options: {
    search?: string;
    tag?: JournalTag;
    limit?: number;
  } = {}): Promise<JournalListItem[]> {
    if (options.search && !options.tag && (await checkFts(this.db))) {
      const ftsQuery = escapeFtsQuery(options.search);
      if (ftsQuery) {
        try {
          const rows = await this.db.getAllAsync<JournalRow>(
            `SELECT je.* FROM journal_entries je
             INNER JOIN journal_entries_fts fts ON je.id = fts.entry_id
             WHERE journal_entries_fts MATCH ?
             ORDER BY je.created_at DESC
             ${options.limit ? 'LIMIT ?' : ''}`,
            options.limit ? [ftsQuery, options.limit] : [ftsQuery],
          );
          return this.mapListItems(rows);
        } catch {
          ftsAvailable = false;
        }
      }
    }

    let query = 'SELECT DISTINCT je.* FROM journal_entries je';
    const params: (string | number)[] = [];

    if (options.tag) {
      query += ' JOIN journal_tags jt ON je.id = jt.entry_id WHERE jt.tag = ?';
      params.push(options.tag);
    } else if (options.search) {
      query += ' WHERE je.body LIKE ?';
      params.push(`%${options.search}%`);
    }

    query += ' ORDER BY je.created_at DESC';
    if (options.limit) {
      query += ' LIMIT ?';
      params.push(options.limit);
    }

    const rows = await this.db.getAllAsync<JournalRow>(query, params);
    return this.mapListItems(rows);
  }

  private async mapListItems(rows: JournalRow[]): Promise<JournalListItem[]> {
    const items: JournalListItem[] = [];
    for (const row of rows) {
      const tags = await this.getTags(row.id);
      items.push({
        ...mapRow(row),
        tags,
        preview: row.body.slice(0, 120),
      });
    }
    return items;
  }

  async getTopTag(from: string, to: string): Promise<JournalTag | null> {
    const row = await this.db.getFirstAsync<{ tag: JournalTag; cnt: number }>(
      `SELECT jt.tag, COUNT(*) as cnt FROM journal_tags jt
       JOIN journal_entries je ON je.id = jt.entry_id
       WHERE je.date >= ? AND je.date <= ?
       GROUP BY jt.tag ORDER BY cnt DESC LIMIT 1`,
      [from, to],
    );
    return row?.tag ?? null;
  }

  private async getTags(entryId: string): Promise<JournalTag[]> {
    const rows = await this.db.getAllAsync<{ tag: JournalTag }>(
      'SELECT tag FROM journal_tags WHERE entry_id = ?',
      [entryId],
    );
    return rows.map((r) => r.tag);
  }
}

function mapRow(row: JournalRow): JournalEntry {
  return {
    id: row.id,
    date: row.date,
    period: row.period,
    body: row.body,
    entryType: row.entry_type,
    tags: [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
