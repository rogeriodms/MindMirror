import { cosineSimilarity } from '@mindmirror/core';
import type { EmbeddingsRepository } from '../repositories/embeddings-repository';
import type { JournalRepository, JournalListItem } from '../repositories/journal-repository';

export interface SemanticSearchResult {
  entry: JournalListItem;
  score: number;
}

export async function semanticSearchJournal(
  query: string,
  embeddings: EmbeddingsRepository,
  journal: JournalRepository,
  limit = 20,
): Promise<SemanticSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const { embed } = await import('./llama-service');
  const queryVector = await embed(trimmed);
  if (!queryVector) return [];

  const stored = await embeddings.listBySourceType('journal', 500);
  const scored: SemanticSearchResult[] = [];

  for (const item of stored) {
    const score = cosineSimilarity(queryVector, item.vector);
    if (score < 0.35) continue;
    const entry = await journal.getById(item.sourceId);
    if (!entry) continue;
    scored.push({
      entry: {
        ...entry,
        preview: entry.body.slice(0, 160),
      },
      score,
    });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
