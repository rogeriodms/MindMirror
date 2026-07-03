import type * as SQLite from 'expo-sqlite';
import type { LocaleMode, UserSettings } from '@mindmirror/core';

const DEFAULTS: UserSettings = {
  onboardingCompleted: false,
  morningReminderTime: '08:00',
  eveningReminderTime: '21:00',
  notificationsEnabled: true,
  biometricLock: false,
  localeMode: 'device',
  locale: 'pt-BR',
  pinEnabled: false,
  themeMode: 'system',
  adsEnabled: true,
  adsPersonalized: false,
};

function parseValue<T>(raw: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return raw as T;
  }
}

export class SettingsRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async get<K extends keyof UserSettings>(key: K): Promise<UserSettings[K]> {
    if (key === 'adsEnabled') return true as UserSettings[K];
    const row = await this.db.getFirstAsync<{ value: string }>(
      'SELECT value FROM user_settings WHERE key = ?',
      [camelToSnake(key)],
    );
    if (!row) return DEFAULTS[key];
    return parseValue<UserSettings[K]>(row.value);
  }

  async set<K extends keyof UserSettings>(key: K, value: UserSettings[K]): Promise<void> {
    if (key === 'adsEnabled') return;
    const serialized = typeof value === 'string' ? JSON.stringify(value) : JSON.stringify(value);
    await this.db.runAsync(
      'INSERT OR REPLACE INTO user_settings (key, value) VALUES (?, ?)',
      [camelToSnake(key), serialized],
    );
  }

  async getAll(): Promise<UserSettings> {
    return {
      onboardingCompleted: await this.get('onboardingCompleted'),
      morningReminderTime: await this.get('morningReminderTime'),
      eveningReminderTime: await this.get('eveningReminderTime'),
      notificationsEnabled: await this.get('notificationsEnabled'),
      biometricLock: await this.get('biometricLock'),
      disclaimerAcceptedAt: await this.get('disclaimerAcceptedAt'),
      localeMode: await this.get('localeMode'),
      locale: await this.get('locale'),
      llmModelVersion: await this.get('llmModelVersion'),
      embeddingModelVersion: await this.get('embeddingModelVersion'),
      pinEnabled: await this.get('pinEnabled'),
      themeMode: await this.get('themeMode'),
      adsEnabled: await this.get('adsEnabled'),
      adsPersonalized: await this.get('adsPersonalized'),
    };
  }

  async saveAll(settings: Partial<UserSettings>): Promise<void> {
    for (const [key, value] of Object.entries(settings)) {
      if (value !== undefined) {
        await this.set(key as keyof UserSettings, value as never);
      }
    }
  }
}

function camelToSnake(key: string): string {
  const map: Record<string, string> = {
    onboardingCompleted: 'onboarding_completed',
    morningReminderTime: 'morning_reminder_time',
    eveningReminderTime: 'evening_reminder_time',
    notificationsEnabled: 'notifications_enabled',
    biometricLock: 'biometric_lock',
    disclaimerAcceptedAt: 'disclaimer_accepted_at',
    localeMode: 'locale_mode',
    locale: 'locale',
    llmModelVersion: 'llm_model_version',
    embeddingModelVersion: 'embedding_model_version',
    pinEnabled: 'pin_enabled',
    themeMode: 'theme_mode',
    adsEnabled: 'ads_enabled',
    adsPersonalized: 'ads_personalized',
  };
  return map[key] ?? key;
}

export async function loadLocaleFromSettings(
  db: SQLite.SQLiteDatabase,
): Promise<{ localeMode: LocaleMode; locale: string }> {
  const repo = new SettingsRepository(db);
  return {
    localeMode: await repo.get('localeMode'),
    locale: await repo.get('locale'),
  };
}
