import { describe, it, expect, beforeEach } from 'vitest';
import { createTestDatabase, type MockSqliteDatabase } from './helpers/mock-sqlite';
import { SettingsRepository } from '../repositories/settings-repository';
import { JournalRepository } from '../repositories/journal-repository';
import { DailyEntryRepository } from '../repositories/daily-entry-repository';
import { InsightsRepository } from '../repositories/insights-repository';
import { HealthSnapshotsRepository } from '../repositories/health-snapshots-repository';

describe('repository integration (mock sqlite)', () => {
  let db: MockSqliteDatabase;

  beforeEach(async () => {
    db = await createTestDatabase();
  });

  it('persists settings', async () => {
    const repo = new SettingsRepository(db as never);
    await repo.set('locale', 'en');
    const all = await repo.getAll();
    expect(all.locale).toBe('en');
  });

  it('creates and lists journal entries', async () => {
    const repo = new JournalRepository(db as never);
    const entry = await repo.create('2026-07-01', 'evening', 'Dia difícil no trabalho', ['work']);
    expect(entry.id).toBeTruthy();
    const list = await repo.list({ search: 'trabalho' });
    expect(list.length).toBeGreaterThanOrEqual(1);
  });

  it('deletes journal entries', async () => {
    const repo = new JournalRepository(db as never);
    const entry = await repo.create('2026-07-02', 'morning', 'Registro para apagar', ['health']);
    expect(await repo.delete(entry.id)).toBe(true);
    expect(await repo.getById(entry.id)).toBeNull();
    const list = await repo.list();
    expect(list.find((item) => item.id === entry.id)).toBeUndefined();
  });

  it('upserts daily entries by date and period', async () => {
    const repo = new DailyEntryRepository(db as never);
    await repo.upsert('2026-07-01', 'morning', {
      wakeFeeling: 7,
      sleepQuality: 6,
      gratitude: ['família'],
      mainGoal: 'Focar no projeto',
    });
    const existing = await repo.getByDateAndPeriod('2026-07-01', 'morning');
    expect(existing?.content).toMatchObject({ mainGoal: 'Focar no projeto' });
    await repo.upsert('2026-07-01', 'morning', {
      wakeFeeling: 8,
      sleepQuality: 7,
      gratitude: ['família'],
      mainGoal: 'Focar no projeto atualizado',
    });
    const updated = await repo.getByDateAndPeriod('2026-07-01', 'morning');
    expect((updated?.content as { mainGoal: string }).mainGoal).toBe('Focar no projeto atualizado');
  });

  it('stores insights with evidence', async () => {
    const repo = new InsightsRepository(db as never);
    const insight = await repo.create({
      type: 'suggestion',
      content: 'Padrão de estresse em dias úteis',
      confidence: 0.7,
      evidence: [{ entryId: 'e1', excerpt: 'trecho', date: '2026-07-01' }],
      entryIds: ['e1'],
    });
    expect(insight.id).toBeTruthy();
    const recent = await repo.listRecent(5);
    expect(recent.length).toBe(1);
  });

  it('upserts health snapshots by date', async () => {
    const repo = new HealthSnapshotsRepository(db as never);
    await repo.upsert({ date: '2026-07-01', sleepHours: 6.5, steps: 8000, activeMinutes: 45, source: 'test' });
    await repo.upsert({ date: '2026-07-01', sleepHours: 7, steps: 9000, activeMinutes: 50, source: 'test' });
    const snap = await repo.getByDate('2026-07-01');
    expect(snap?.sleepHours).toBe(7);
  });
});

describe('migrations', () => {
  it('applies all migrations without error', async () => {
    const db = await createTestDatabase();
    const row = await db.getFirstAsync<{ version: number }>(
      'SELECT version FROM schema_meta ORDER BY version DESC LIMIT 1',
    );
    expect(row?.version).toBeGreaterThanOrEqual(1);
  });
});
