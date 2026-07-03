import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import type { Repositories } from '../repositories';

export interface ExportOptions {
  includeJournal?: boolean;
  includeMetrics?: boolean;
  includeInsights?: boolean;
  includeAudio?: boolean;
  includeHealth?: boolean;
  redactSensitive?: boolean;
}

function redactJournalBody(body: string, redact: boolean): string {
  if (!redact) return body;
  return '[conteúdo redigido na exportação]';
}

export async function exportAllData(
  repos: Repositories,
  options: ExportOptions = {},
): Promise<boolean> {
  const includeJournal = options.includeJournal !== false;
  const includeMetrics = options.includeMetrics !== false;
  const includeInsights = options.includeInsights !== false;
  const includeAudio = options.includeAudio !== false;
  const includeHealth = options.includeHealth !== false;
  const redactSensitive = options.redactSensitive === true;

  const settings = await repos.settings.getAll();
  const payload: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    redacted: redactSensitive,
    settings: {
      locale: settings.locale,
      localeMode: settings.localeMode,
      notificationsEnabled: settings.notificationsEnabled,
    },
  };

  if (includeJournal) {
    const dailyEntries = await repos.dailyEntries.listRecent(365);
    payload.dailyEntries = redactSensitive
      ? dailyEntries.map((e) => ({ ...e, content: '[redigido]' }))
      : dailyEntries;
    const journalEntries = await repos.journal.list({ limit: 365 });
    payload.journalEntries = journalEntries.map((e) => ({
      ...e,
      body: redactJournalBody(e.body, redactSensitive),
      preview: redactSensitive ? '[redigido]' : e.preview,
    }));
  }
  if (includeMetrics) {
    payload.emotionalMetrics = await repos.emotionalMetrics.getByDateRange('2000-01-01', '2099-12-31');
  }
  if (includeInsights) {
    const insights = await repos.insights.listRecent(100);
    payload.insights = redactSensitive
      ? insights.map((i) => ({ ...i, evidence: [], content: i.content }))
      : insights;
    payload.latestSummary = await repos.summaries.getLatest('weekly');
  }
  if (includeAudio) {
    const audioEntries = await repos.audio.listRecent(365);
    payload.audioEntries = redactSensitive
      ? audioEntries.map((a) => ({ ...a, transcript: a.transcript ? '[redigido]' : null }))
      : audioEntries;
  }
  if (includeHealth) {
    payload.healthSnapshots = await repos.healthSnapshots.getByDateRange('2000-01-01', '2099-12-31');
  }

  const path = `${FileSystem.cacheDirectory}mindmirror-export.json`;
  await FileSystem.writeAsStringAsync(path, JSON.stringify(payload, null, 2));
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(path, { mimeType: 'application/json' });
    return true;
  }
  return false;
}
