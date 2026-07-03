import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { UserSettings } from '@mindmirror/core';
import { getRepositories, type Repositories } from '../repositories';
import { initI18n } from '../i18n';
import { loadLocaleFromSettings } from '../repositories/settings-repository';
import { analysisQueue, createAiProvider } from '../ai/analysis-queue';
import { transcriptionQueue } from '../ai/transcription-queue';

interface AppContextValue {
  repos: Repositories | null;
  settings: UserSettings | null;
  ready: boolean;
  refreshSettings: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  repos: null,
  settings: null,
  ready: false,
  refreshSettings: async () => {},
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [repos, setRepos] = useState<Repositories | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [ready, setReady] = useState(false);

  const refreshSettings = async () => {
    if (!repos) return;
    const all = await repos.settings.getAll();
    setSettings(all);
    analysisQueue.setProvider(createAiProvider(all.aiMode));
    await initI18n({
      localeMode: all.localeMode,
      manualLocale: all.locale,
    });
  };

  useEffect(() => {
    (async () => {
      const r = await getRepositories();
      analysisQueue.setRepositories(r);
      transcriptionQueue.setRepositories(r);
      setRepos(r);
      const all = await r.settings.getAll();
      setSettings(all);
      analysisQueue.setProvider(createAiProvider(all.aiMode));
      const locale = await loadLocaleFromSettings(r.db);
      await initI18n({
        localeMode: locale.localeMode,
        manualLocale: locale.locale,
      });
      setReady(true);
    })();
  }, []);

  return (
    <AppContext.Provider value={{ repos, settings, ready, refreshSettings }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
