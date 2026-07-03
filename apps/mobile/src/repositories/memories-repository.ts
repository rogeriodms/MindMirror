import type * as SQLite from 'expo-sqlite';
import type { ConsolidatedMemory, MemoryType } from '@mindmirror/core';
import { generateId } from '../utils/uuid';

interface MemoryRow {
  id: string;
  memory_type: MemoryType;
  content: string;
  metadata: string;
  embedding_id: string | null;
  consolidated_at: string;
  valid_until: string | null;
}

function mapRow(row: MemoryRow): ConsolidatedMemory {
  return {
    id: row.id,
    memoryType: row.memory_type,
    content: row.content,
    metadata: JSON.parse(row.metadata) as Record<string, unknown>,
    embeddingId: row.embedding_id ?? undefined,
    consolidatedAt: row.consolidated_at,
    validUntil: row.valid_until ?? undefined,
  };
}

export class MemoriesRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async create(input: {
    memoryType: MemoryType;
    content: string;
    metadata?: Record<string, unknown>;
    embeddingId?: string;
    validUntil?: string;
  }): Promise<ConsolidatedMemory> {
    const id = generateId();
    const now = new Date().toISOString();
    await this.db.runAsync(
      `INSERT INTO consolidated_memories (id, memory_type, content, metadata, embedding_id, consolidated_at, valid_until)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.memoryType,
        input.content,
        JSON.stringify(input.metadata ?? {}),
        input.embeddingId ?? null,
        now,
        input.validUntil ?? null,
      ],
    );
    return mapRow({
      id,
      memory_type: input.memoryType,
      content: input.content,
      metadata: JSON.stringify(input.metadata ?? {}),
      embedding_id: input.embeddingId ?? null,
      consolidated_at: now,
      valid_until: input.validUntil ?? null,
    });
  }

  async listByType(memoryType: MemoryType, limit = 50): Promise<ConsolidatedMemory[]> {
    const rows = await this.db.getAllAsync<MemoryRow>(
      'SELECT * FROM consolidated_memories WHERE memory_type = ? ORDER BY consolidated_at DESC LIMIT ?',
      [memoryType, limit],
    );
    return rows.map(mapRow);
  }

  async listRecent(limit = 20): Promise<ConsolidatedMemory[]> {
    const rows = await this.db.getAllAsync<MemoryRow>(
      'SELECT * FROM consolidated_memories ORDER BY consolidated_at DESC LIMIT ?',
      [limit],
    );
    return rows.map(mapRow);
  }
}
