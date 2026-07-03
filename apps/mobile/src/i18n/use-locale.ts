import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_LOCALE,
  resolveLocale,
  SUPPORTED_LOCALES,
  type LocaleMode,
} from '@mindmirror/core';
import { changeLanguage, getDeviceTag } from './index';

export interface LocalePreferences {
  localeMode: LocaleMode;
  locale: string;
}

export function useLocale(preferences: LocalePreferences) {
  const [activeLocale, setActiveLocale] = useState(() =>
    resolveLocale(preferences.localeMode, preferences.locale, getDeviceTag()),
  );

  const applyLocale = useCallback(async () => {
    const next = await changeLanguage(preferences.localeMode, preferences.locale);
    setActiveLocale(next);
  }, [preferences.localeMode, preferences.locale]);

  useEffect(() => {
    void applyLocale();
  }, [applyLocale]);

  return {
    activeLocale,
    deviceTag: getDeviceTag(),
    supportedLocales: SUPPORTED_LOCALES,
    defaultLocale: DEFAULT_LOCALE,
    applyLocale,
  };
}
