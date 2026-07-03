import type { LocaleMode } from '../types/index.js';

export {
  SUPPORTED_LOCALES,
  SUPPORTED_LOCALE_CODES,
  DEFAULT_LOCALE,
  isSupportedLocale,
  resolveDeviceLocale,
  resolveLocale,
} from './supported-locales.js';
export type { SupportedLocale } from './supported-locales.js';

import ptBRCommon from './locales/pt-BR/common.json';
import ptBROnboarding from './locales/pt-BR/onboarding.json';
import ptBRCheckin from './locales/pt-BR/checkin.json';
import ptBRDashboard from './locales/pt-BR/dashboard.json';
import ptBRSettings from './locales/pt-BR/settings.json';
import ptBRNotifications from './locales/pt-BR/notifications.json';
import ptBRSafety from './locales/pt-BR/safety.json';
import ptBRSecurityUi from './locales/pt-BR/security.json';

import enCommon from './locales/en/common.json';
import enOnboarding from './locales/en/onboarding.json';
import enCheckin from './locales/en/checkin.json';
import enDashboard from './locales/en/dashboard.json';
import enSettings from './locales/en/settings.json';
import enNotifications from './locales/en/notifications.json';
import enSafety from './locales/en/safety.json';
import enSecurityUi from './locales/en/security.json';

import esCommon from './locales/es/common.json';
import esOnboarding from './locales/es/onboarding.json';
import esCheckin from './locales/es/checkin.json';
import esDashboard from './locales/es/dashboard.json';
import esSettings from './locales/es/settings.json';
import esNotifications from './locales/es/notifications.json';
import esSafety from './locales/es/safety.json';
import esSecurityUi from './locales/es/security.json';

import ptBRHome from './locales/pt-BR/home.json';
import ptBRHistory from './locales/pt-BR/history.json';

import enHome from './locales/en/home.json';
import enHistory from './locales/en/history.json';

import esHome from './locales/es/home.json';
import esHistory from './locales/es/history.json';

export const I18N_NAMESPACES = [
  'common',
  'onboarding',
  'checkin',
  'dashboard',
  'settings',
  'notifications',
  'safety',
  'home',
  'history',
  'security',
] as const;

export type I18nNamespace = (typeof I18N_NAMESPACES)[number];

export const localeResources: Record<string, Record<I18nNamespace, object>> = {
  'pt-BR': {
    common: ptBRCommon,
    onboarding: ptBROnboarding,
    checkin: ptBRCheckin,
    dashboard: ptBRDashboard,
    settings: ptBRSettings,
    notifications: ptBRNotifications,
    safety: ptBRSafety,
    home: ptBRHome,
    history: ptBRHistory,
    security: ptBRSecurityUi,
  },
  en: {
    common: enCommon,
    onboarding: enOnboarding,
    checkin: enCheckin,
    dashboard: enDashboard,
    settings: enSettings,
    notifications: enNotifications,
    safety: enSafety,
    home: enHome,
    history: enHistory,
    security: enSecurityUi,
  },
  es: {
    common: esCommon,
    onboarding: esOnboarding,
    checkin: esCheckin,
    dashboard: esDashboard,
    settings: esSettings,
    notifications: esNotifications,
    safety: esSafety,
    home: esHome,
    history: esHistory,
    security: esSecurityUi,
  },
};

export interface LocaleConfig {
  localeMode: LocaleMode;
  locale: string;
  deviceTag: string;
}

import { resolveLocale } from './supported-locales.js';

export function getActiveLocale(config: LocaleConfig): string {
  return resolveLocale(config.localeMode, config.locale, config.deviceTag);
}

export function getResourcesForLocale(locale: string): Record<I18nNamespace, object> {
  return localeResources[locale] ?? localeResources['pt-BR'];
}
