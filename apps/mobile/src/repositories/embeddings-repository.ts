import type * as SQLite from 'expo-sqlite';
import { blobToEmbedding, embeddingToBlob } from '@mindmirror/core';
import { generateId } from '../utils/uuid';

export type EmbeddingSourceType = 'journal' | 'daily' | 'summary' | 'memory';

export interface EntryEmbedding {
  id: string;
  sourceType: EmbeddingSourceType;
  sourceId: string;
  vector: Float32Array;
  modelVersion: string;
  createdAt: string;
}

interface EmbeddingRow {
  id: string;
  source_type: EmbeddingSourceType;
  source_id: string;
  embedding: Uint8Array;
  model_version: string;
  created_at: string;
}

function mapRow(row: EmbeddingRow): EntryEmbedding {
  return {
    id: row.id,
    sourceType: row.source_type,
    sourceId: row.source_id,
    vector: blobToEmbedding(row.embedding),
    modelVersion: row.model_version,
    createdAt: row.created_at,
  };
}

export class EmbeddingsRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async upsert(input: {
    sourceType: EmbeddingSourceType;
    sourceId: string;
    vector: Float32Array;
    modelVersion: string;
  }): Promise<EntryEmbedding> {
    const existing = await this.getBySource(input.sourceType, input.sourceId);
    const id = existing?.id ?? generateId();
    const now = new Date().toISOString();
    const blob = embeddingToBlob(input.vector);

    if (existing) {
      await this.db.runAsync(
        'UPDATE entry_embeddings SET embedding = ?, model_version = ?, created_at = ? WHERE id = ?',
        [blob, input.modelVersion, now, id],
      );
    } else {
      await this.db.runAsync(
        `INSERT INTO entry_embeddings (id, source_type, source_id, embedding, model_version, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, input.sourceType, input.sourceId, blob, input.modelVersion, now],
      );
    }

    return {
      id,
      sourceType: input.sourceType,
      sourceId: input.sourceId,
      vector: input.vector,
      modelVersion: input.modelVersion,
      createdAt: now,
    };
  }

  async getBySource(sourceType: EmbeddingSourceType, sourceId: string): Promise<EntryEmbedding | null> {
    const row = await this.db.getFirstAsync<EmbeddingRow>(
      'SELECT * FROM entry_embeddings WHERE source_type = ? AND source_id = ?',
      [sourceType, sourceId],
    );
    return row ? mapRow(row) : null;
  }

  async listBySourceType(sourceType: EmbeddingSourceType, limit = 500): Promise<EntryEmbedding[]> {
    const rows = await this.db.getAllAsync<EmbeddingRow>(
      'SELECT * FROM entry_embeddings WHERE source_type = ? ORDER BY created_at DESC LIMIT ?',
      [sourceType, limit],
    );
    return rows.map(mapRow);
  }

  async deleteBySource(sourceType: EmbeddingSourceType, sourceId: string): Promise<void> {
    await this.db.runAsync(
      'DELETE FROM entry_embeddings WHERE source_type = ? AND source_id = ?',
      [sourceType, sourceId],
    );
  }
}
