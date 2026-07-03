export interface SupportedLocale {
  code: string;
  name: string;
  nativeName: string;
}

export const SUPPORTED_LOCALES: SupportedLocale[] = [
  { code: 'pt-BR', name: 'Portuguese (Brazil)', nativeName: 'Português (Brasil)' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
];

export const DEFAULT_LOCALE = 'pt-BR';

export const SUPPORTED_LOCALE_CODES = SUPPORTED_LOCALES.map((l) => l.code);

export function isSupportedLocale(code: string): boolean {
  return SUPPORTED_LOCALE_CODES.includes(code);
}

/**
 * Resolve locale from device tag (e.g. "pt-BR", "en-US", "es-MX").
 * Falls back to language prefix, then DEFAULT_LOCALE.
 */
export function resolveDeviceLocale(deviceTag: string): string {
  const normalized = deviceTag.replace('_', '-');

  if (isSupportedLocale(normalized)) {
    return normalized;
  }

  const language = normalized.split('-')[0];
  const match = SUPPORTED_LOCALE_CODES.find(
    (code) => code === language || code.startsWith(`${language}-`),
  );
  return match ?? DEFAULT_LOCALE;
}

export function resolveLocale(
  localeMode: 'device' | 'manual',
  manualLocale: string,
  deviceTag: string,
): string {
  if (localeMode === 'manual' && isSupportedLocale(manualLocale)) {
    return manualLocale;
  }
  return resolveDeviceLocale(deviceTag);
}
