import * as Localization from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import {
  DEFAULT_LOCALE,
  getResourcesForLocale,
  I18N_NAMESPACES,
  resolveLocale,
  type LocaleMode,
} from '@mindmirror/core';

export interface I18nInitOptions {
  localeMode?: LocaleMode;
  manualLocale?: string;
}

let initialized = false;

export function getDeviceTag(): string {
  return Localization.getLocales()[0]?.languageTag ?? DEFAULT_LOCALE;
}

export async function initI18n(options: I18nInitOptions = {}): Promise<typeof i18n> {
  const localeMode = options.localeMode ?? 'device';
  const manualLocale = options.manualLocale ?? DEFAULT_LOCALE;
  const deviceTag = getDeviceTag();
  const activeLocale = resolveLocale(localeMode, manualLocale, deviceTag);
  const resources = getResourcesForLocale(activeLocale);

  if (!initialized) {
    await i18n.use(initReactI18next).init({
      compatibilityJSON: 'v4',
      lng: activeLocale,
      fallbackLng: DEFAULT_LOCALE,
      ns: [...I18N_NAMESPACES],
      defaultNS: 'common',
      resources: {
        [activeLocale]: resources,
      },
      interpolation: { escapeValue: false },
    });
    initialized = true;
    return i18n;
  }

  await changeLanguage(localeMode, manualLocale);
  return i18n;
}

export async function changeLanguage(
  localeMode: LocaleMode,
  manualLocale: string,
): Promise<string> {
  const deviceTag = getDeviceTag();
  const activeLocale = resolveLocale(localeMode, manualLocale, deviceTag);
  const resources = getResourcesForLocale(activeLocale);

  for (const ns of I18N_NAMESPACES) {
    i18n.addResourceBundle(activeLocale, ns, resources[ns], true, true);
  }

  await i18n.changeLanguage(activeLocale);
  return activeLocale;
}

export { i18n };
