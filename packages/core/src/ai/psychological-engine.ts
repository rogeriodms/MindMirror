import { cosineSimilarity } from './vector-math.js';

export interface EmotionExtraction {
  name: string;
  intensity: number;
  evidence: string;
}

export interface DistortionExtraction {
  type: string;
  phrase: string;
  evidence: string;
}

export interface EntryExtraction {
  emotions: EmotionExtraction[];
  cognitiveDistortions: DistortionExtraction[];
  topics: string[];
  sentiment: number;
}

export interface SimilarEntry {
  sourceId: string;
  score: number;
  excerpt: string;
  date?: string;
}

const ANALYZE_PROMPTS: Record<string, string> = {
  'pt-BR': `Você é um analista comportamental do app MindMirror. NÃO faça diagnósticos clínicos. NÃO prescreva tratamento.

Analise a entrada do diário e retorne APENAS JSON válido no formato:
{
  "emotions": [{ "name": string, "intensity": number, "evidence": string }],
  "cognitiveDistortions": [{ "type": string, "phrase": string, "evidence": string }],
  "topics": string[],
  "sentiment": number
}

Emoções possíveis: happiness, sadness, fear, anxiety, anger, guilt, shame, hope.
Distorções possíveis: catastrophizing, overgeneralization, all_or_nothing, mind_reading, personalization, negative_filter.

Responda exclusivamente em {{locale}}.
Use linguagem reflexiva. Nunca diga "você tem depressão" ou equivalente.

Entrada do usuário:
{{entry}}`,
  en: `You are a behavioral analyst for MindMirror. Do NOT make clinical diagnoses. Do NOT prescribe treatment.

Analyze the journal entry and return ONLY valid JSON:
{
  "emotions": [{ "name": string, "intensity": number, "evidence": string }],
  "cognitiveDistortions": [{ "type": string, "phrase": string, "evidence": string }],
  "topics": string[],
  "sentiment": number
}

Possible emotions: happiness, sadness, fear, anxiety, anger, guilt, shame, hope.
Possible distortions: catastrophizing, overgeneralization, all_or_nothing, mind_reading, personalization, negative_filter.

Respond only in {{locale}}.
Use reflective language. Never say "you have depression" or equivalent.

User entry:
{{entry}}`,
  es: `Eres un analista conductual de MindMirror. NO hagas diagnósticos clínicos. NO prescribas tratamiento.

Analiza la entrada del diario y devuelve SOLO JSON válido:
{
  "emotions": [{ "name": string, "intensity": number, "evidence": string }],
  "cognitiveDistortions": [{ "type": string, "phrase": string, "evidence": string }],
  "topics": string[],
  "sentiment": number
}

Emociones posibles: happiness, sadness, fear, anxiety, anger, guilt, shame, hope.
Distorciones posibles: catastrophizing, overgeneralization, all_or_nothing, mind_reading, personalization, negative_filter.

Responde exclusivamente en {{locale}}.
Usa lenguaje reflexivo. Nunca digas "tienes depresión" o equivalente.

Entrada del usuario:
{{entry}}`,
};

function resolveLang(locale: string): 'pt-BR' | 'en' | 'es' {
  if (locale.startsWith('pt')) return 'pt-BR';
  if (locale.startsWith('es')) return 'es';
  return 'en';
}

export function buildAnalyzeEntryPrompt(text: string, locale: string): string {
  const lang = resolveLang(locale);
  const localeLabel = lang === 'pt-BR' ? 'português brasileiro' : lang === 'es' ? 'español' : 'English';
  return (ANALYZE_PROMPTS[lang] ?? ANALYZE_PROMPTS['pt-BR'])
    .replace(/\{\{locale\}\}/g, localeLabel)
    .replace(/\{\{entry\}\}/g, text.slice(0, 2000));
}

export function parseEntryExtraction(raw: string): EntryExtraction | null {
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]) as Partial<EntryExtraction>;
    return {
      emotions: Array.isArray(parsed.emotions)
        ? parsed.emotions.map((e) => ({
            name: String((e as EmotionExtraction).name ?? ''),
            intensity: Number((e as EmotionExtraction).intensity ?? 0.5),
            evidence: String((e as EmotionExtraction).evidence ?? ''),
          }))
        : [],
      cognitiveDistortions: Array.isArray(parsed.cognitiveDistortions)
        ? parsed.cognitiveDistortions.map((d) => ({
            type: String((d as DistortionExtraction).type ?? ''),
            phrase: String((d as DistortionExtraction).phrase ?? ''),
            evidence: String((d as DistortionExtraction).evidence ?? ''),
          }))
        : [],
      topics: Array.isArray(parsed.topics) ? parsed.topics.map(String) : [],
      sentiment: typeof parsed.sentiment === 'number' ? parsed.sentiment : 0.5,
    };
  } catch {
    return null;
  }
}

export function extractionToSummary(extraction: EntryExtraction, locale: string): string {
  const lang = resolveLang(locale);
  const topEmotion = extraction.emotions[0];
  const topics = extraction.topics.slice(0, 2).join(', ') || 'reflection';

  if (lang === 'en') {
    return topEmotion
      ? `I notice ${topEmotion.name} (${Math.round(topEmotion.intensity * 100)}%) around ${topics}.`
      : `Your entry touches on ${topics}.`;
  }
  if (lang === 'es') {
    return topEmotion
      ? `Percibo ${topEmotion.name} (${Math.round(topEmotion.intensity * 100)}%) en torno a ${topics}.`
      : `Tu entrada habla de ${topics}.`;
  }
  return topEmotion
    ? `Percebo ${topEmotion.name} (${Math.round(topEmotion.intensity * 100)}%) em torno de ${topics}.`
    : `Seu registro fala de ${topics}.`;
}

export function buildLongitudinalPrompt(input: {
  locale: string;
  currentExtraction: EntryExtraction;
  similarEntries: SimilarEntry[];
  patterns: string[];
  metricsSummary: string;
}): string {
  const lang = resolveLang(input.locale);
  const langLabel = lang === 'pt-BR' ? 'português brasileiro' : lang === 'es' ? 'español' : 'English';

  return `You are MindMirror's longitudinal analyst. Respond ONLY with valid JSON in ${langLabel}:
{
  "insightType": "emotion_pattern" | "cognitive_distortion" | "habit_correlation" | "behavior_pattern" | "weekly_summary",
  "content": "reflective insight in 2-3 sentences",
  "confidence": 0.0 to 1.0,
  "memoryContent": "optional consolidated pattern for future reference"
}

Never diagnose. Base the insight on the evidence below.

Current extraction:
${JSON.stringify(input.currentExtraction)}

Similar past entries:
${JSON.stringify(input.similarEntries)}

Deterministic patterns:
${JSON.stringify(input.patterns)}

Recent metrics:
${input.metricsSummary}`;
}

export interface LongitudinalInsightDraft {
  insightType: string;
  content: string;
  confidence: number;
  memoryContent?: string;
}

export function parseLongitudinalInsight(raw: string): LongitudinalInsightDraft | null {
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]) as Partial<LongitudinalInsightDraft>;
    if (!parsed.content) return null;
    return {
      insightType: String(parsed.insightType ?? 'emotion_pattern'),
      content: String(parsed.content),
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.6,
      memoryContent: parsed.memoryContent ? String(parsed.memoryContent) : undefined,
    };
  } catch {
    return null;
  }
}

export function rankSimilarEntries<T extends { sourceId: string; vector: Float32Array; excerpt: string; date?: string }>(
  query: Float32Array,
  candidates: T[],
  topK = 5,
): SimilarEntry[] {
  return candidates
    .map((c) => ({
      sourceId: c.sourceId,
      score: cosineSimilarity(query, c.vector),
      excerpt: c.excerpt,
      date: c.date,
    }))
    .filter((c) => c.score > 0.3)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
