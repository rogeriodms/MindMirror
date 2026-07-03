import type { InsightType } from '@mindmirror/core';
import {
  buildLongitudinalPrompt,
  parseLongitudinalInsight,
  parseEntryExtraction,
  rankSimilarEntries,
  analyzeJournalEntry,
} from '@mindmirror/core';
import { validateInsight } from '@mindmirror/core/safety';
import type { Repositories } from '../repositories';
import { complete, embed } from './llama-service';
import { safeError } from '../utils/safe-logger';
import { daysAgo, todayDateString } from '../utils/date';

interface LongitudinalJob {
  entryId: string;
  entryText: string;
  locale: string;
}

const INSIGHT_TYPES = new Set<string>([
  'emotion_pattern',
  'cognitive_distortion',
  'habit_correlation',
  'behavior_pattern',
  'weekly_summary',
  'suggestion',
]);

export class LongitudinalQueue {
  private queue: LongitudinalJob[] = [];
  private processing = false;
  private repos: Repositories | null = null;
  private lastRunDate: string | null = null;

  setRepositories(repos: Repositories): void {
    this.repos = repos;
  }

  enqueue(entryId: string, entryText: string, locale: string): void {
    this.queue.push({ entryId, entryText, locale });
    void this.processNext();
  }

  async maybeRunDaily(locale: string): Promise<void> {
    const today = todayDateString();
    if (this.lastRunDate === today) return;
    this.lastRunDate = today;
    const entries = await this.repos?.journal.list({ limit: 1 });
    if (!entries?.length) return;
    this.enqueue(entries[0].id, entries[0].preview, locale);
  }

  private async processNext(): Promise<void> {
    if (this.processing || !this.repos) return;
    const job = this.queue.shift();
    if (!job) return;

    this.processing = true;
    try {
      await this.runJob(job);
    } catch (e) {
      safeError('longitudinal analysis failed', e);
    } finally {
      this.processing = false;
      void this.processNext();
    }
  }

  private async runJob(job: LongitudinalJob): Promise<void> {
    const reflective = analyzeJournalEntry(job.entryText, job.locale);
    let extraction = parseEntryExtraction(JSON.stringify({
      emotions: reflective.emotions.map((name) => ({ name, intensity: 0.6, evidence: job.entryText.slice(0, 80) })),
      cognitiveDistortions: [],
      topics: reflective.topics,
      sentiment: reflective.confidence,
    }));

    const llmRaw = await complete(
      'You are MindMirror behavioral analyst. Return only JSON.',
      `Analyze: ${job.entryText.slice(0, 1500)}`,
      400,
    );
    if (llmRaw) {
      const parsed = parseEntryExtraction(llmRaw);
      if (parsed) extraction = parsed;
    }

    if (!extraction) return;

    const queryVector = await embed(job.entryText);
    const stored = await this.repos!.embeddings.listBySourceType('journal', 200);
    const similar = queryVector
      ? rankSimilarEntries(
          queryVector,
          stored
            .filter((s) => s.sourceId !== job.entryId)
            .map((s) => ({ sourceId: s.sourceId, vector: s.vector, excerpt: s.sourceId })),
          5,
        )
      : [];

    for (const sim of similar) {
      const entry = await this.repos!.journal.getById(sim.sourceId);
      if (entry) sim.excerpt = entry.body.slice(0, 120);
    }

    const to = todayDateString();
    const from = daysAgo(to, 29);
    const dashboard = await this.repos!.dashboard.getDashboard(30, job.locale);
    const patterns = dashboard.patterns.map((p) => p.id);
    const metricsSummary = dashboard.indices
      ? `wellbeing=${dashboard.indices.wellbeing}, anxiety=${dashboard.indices.anxiety}, burnout=${dashboard.indices.burnout}`
      : 'insufficient metrics';

    const prompt = buildLongitudinalPrompt({
      locale: job.locale,
      currentExtraction: extraction,
      similarEntries: similar,
      patterns,
      metricsSummary,
    });

    const raw = await complete('You are MindMirror longitudinal analyst.', prompt, 500);
    const draft = raw ? parseLongitudinalInsight(raw) : null;

    const content = draft?.content ?? this.buildFallbackInsight(extraction, similar, job.locale);
    const validated = validateInsight(content, job.locale);
    if (!validated.safe || !validated.sanitizedText) return;

    const insightType = (draft?.insightType && INSIGHT_TYPES.has(draft.insightType)
      ? draft.insightType
      : 'emotion_pattern') as InsightType;

    await this.repos!.insights.create({
      type: insightType,
      content: validated.sanitizedText,
      confidence: draft?.confidence ?? 0.65,
      evidence: similar.map((s) => ({
        entryId: s.sourceId,
        excerpt: s.excerpt.slice(0, 120),
        date: s.date ?? todayDateString(),
      })),
      entryIds: [job.entryId, ...similar.map((s) => s.sourceId)],
      dateRangeStart: from,
      dateRangeEnd: to,
    });

    if (draft?.memoryContent) {
      await this.repos!.memories.create({
        memoryType: 'pattern',
        content: draft.memoryContent,
        metadata: { entryId: job.entryId, similarCount: similar.length },
      });
    } else if (similar.length >= 2) {
      await this.repos!.memories.create({
        memoryType: 'pattern',
        content: validated.sanitizedText,
        metadata: { entryIds: [job.entryId, ...similar.map((s) => s.sourceId)] },
      });
    }

    if (dashboard.indices && dashboard.daysRecorded >= 7) {
      await this.repos!.summaries.upsert({
        periodType: 'weekly',
        periodStart: from,
        periodEnd: to,
        content: validated.sanitizedText,
        indices: dashboard.indices,
        locale: job.locale,
      });
    }
  }

  private buildFallbackInsight(
    extraction: ReturnType<typeof parseEntryExtraction>,
    similar: { excerpt: string }[],
    locale: string,
  ): string {
    if (!extraction) return '';
    const lang = locale.startsWith('pt') ? 'pt' : locale.startsWith('es') ? 'es' : 'en';
    const emotion = extraction.emotions[0]?.name ?? 'reflection';
    if (lang === 'pt') {
      return similar.length > 0
        ? `Percebo um padrão de ${emotion} que também aparece em ${similar.length} registros anteriores.`
        : `Seu registro atual destaca ${emotion} como tema central.`;
    }
    if (lang === 'es') {
      return similar.length > 0
        ? `Percibo un patrón de ${emotion} que también aparece en ${similar.length} registros anteriores.`
        : `Tu registro actual destaca ${emotion} como tema central.`;
    }
    return similar.length > 0
      ? `I notice a pattern of ${emotion} that also appears in ${similar.length} past entries.`
      : `Your current entry highlights ${emotion} as a central theme.`;
  }
}

export const longitudinalQueue = new LongitudinalQueue();
