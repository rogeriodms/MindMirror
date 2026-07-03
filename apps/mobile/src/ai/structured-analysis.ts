export interface StructuredAnalysis {
  summary: string;
  emotions: string[];
  suggestions: string[];
  topics: string[];
  confidence: number;
}

const FALLBACK: StructuredAnalysis = {
  summary: '',
  emotions: [],
  suggestions: [],
  topics: [],
  confidence: 0.5,
};

export function parseStructuredAnalysis(raw: string, locale: string): StructuredAnalysis {
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return { ...FALLBACK, summary: raw.trim() };
    const parsed = JSON.parse(jsonMatch[0]) as Partial<StructuredAnalysis>;
    return {
      summary: String(parsed.summary ?? raw.trim()),
      emotions: Array.isArray(parsed.emotions) ? parsed.emotions.map(String) : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.map(String) : [],
      topics: Array.isArray(parsed.topics) ? parsed.topics.map(String) : [],
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.6,
    };
  } catch {
    const prefix =
      locale === 'en' ? 'Reflection' : locale === 'es' ? 'Reflexión' : 'Reflexão';
    return { ...FALLBACK, summary: `${prefix}: ${raw.slice(0, 280)}` };
  }
}

export function buildAnalysisPrompt(text: string, locale: string): string {
  const lang =
    locale === 'en' ? 'English' : locale === 'es' ? 'Spanish' : 'Brazilian Portuguese';
  return `Analyze this journal entry. Respond ONLY with valid JSON in ${lang}:
{
  "summary": "reflective 1-2 sentence summary",
  "emotions": ["emotion1"],
  "suggestions": ["gentle question for self-reflection"],
  "topics": ["topic"],
  "confidence": 0.0 to 1.0
}
Never diagnose. Never use clinical labels.

Entry:
${text.slice(0, 2000)}`;
}
