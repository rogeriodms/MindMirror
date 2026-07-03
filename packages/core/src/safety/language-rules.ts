export const FORBIDDEN_DIAGNOSTIC_PATTERNS: Record<string, RegExp[]> = {
  'pt-BR': [
    /\bvocê tem depressão\b/i,
    /\bvocê está deprimid[oa]\b/i,
    /\bansiedade clínica\b/i,
    /\bvocê tem ansiedade\b/i,
    /\bvocê tem tdah\b/i,
    /\bvocê tem bipolar\b/i,
    /\bvocê precisa de medicamento\b/i,
    /\bnão precisa de psicólogo\b/i,
    /\bcom certeza você está em burnout\b/i,
  ],
  en: [
    /\byou have depression\b/i,
    /\byou are depressed\b/i,
    /\bclinical anxiety\b/i,
    /\byou have anxiety disorder\b/i,
    /\byou have adhd\b/i,
    /\byou are bipolar\b/i,
    /\byou need medication\b/i,
    /\byou don't need a therapist\b/i,
    /\byou are definitely burned out\b/i,
  ],
  es: [
    /\btienes depresión\b/i,
    /\bestás deprimid[oa]\b/i,
    /\bansiedad clínica\b/i,
    /\btienes ansiedad\b/i,
    /\btienes tdah\b/i,
    /\beres bipolar\b/i,
    /\bnecesitas medicación\b/i,
    /\bno necesitas psicólogo\b/i,
    /\bseguro que tienes burnout\b/i,
  ],
};

export const INSIGHT_PREFIXES: Record<string, string> = {
  'pt-BR': 'Com base nos seus registros',
  en: 'Based on your entries',
  es: 'Según tus registros',
};

export function containsForbiddenLanguage(text: string, locale: string): boolean {
  const patterns = FORBIDDEN_DIAGNOSTIC_PATTERNS[locale] ?? FORBIDDEN_DIAGNOSTIC_PATTERNS['pt-BR'];
  return patterns.some((pattern) => pattern.test(text));
}

export function ensureInsightPrefix(text: string, locale: string): string {
  const prefix = INSIGHT_PREFIXES[locale] ?? INSIGHT_PREFIXES['pt-BR'];
  if (text.toLowerCase().startsWith(prefix.toLowerCase())) {
    return text;
  }
  return `${prefix}, ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
}
