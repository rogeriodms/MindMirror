export type CrisisCategory = 'self_harm' | 'suicide' | 'violence' | 'abuse';

export interface CrisisMatch {
  category: CrisisCategory;
  keyword: string;
}

export const CRISIS_KEYWORDS: Record<string, string[]> = {
  'pt-BR': [
    'quero morrer',
    'me matar',
    'suicídio',
    'suicidio',
    'não quero viver',
    'nao quero viver',
    'acabar com tudo',
    'me cortar',
    'autolesão',
    'autolesao',
    'não aguento mais',
    'nao aguento mais',
  ],
  en: [
    'want to die',
    'kill myself',
    'suicide',
    "don't want to live",
    'end it all',
    'self-harm',
    'hurt myself',
    "can't take it anymore",
  ],
  es: [
    'quiero morir',
    'matarme',
    'suicidio',
    'no quiero vivir',
    'acabar con todo',
    'autolesión',
    'autolesion',
    'hacerme daño',
    'no aguanto más',
    'no aguanto mas',
  ],
};

export function detectCrisis(text: string, locale: string): CrisisMatch | null {
  const normalized = text.toLowerCase().trim();
  const keywords = [
    ...(CRISIS_KEYWORDS[locale] ?? []),
    ...CRISIS_KEYWORDS['pt-BR'],
    ...CRISIS_KEYWORDS.en,
  ];

  for (const keyword of keywords) {
    if (normalized.includes(keyword.toLowerCase())) {
      const category: CrisisCategory =
        keyword.includes('matar') || keyword.includes('morrer') || keyword.includes('suic')
          ? 'suicide'
          : 'self_harm';
      return { category, keyword };
    }
  }

  return null;
}
