export interface ReflectiveAnalysis {
  summary: string;
  emotions: string[];
  suggestions: string[];
  topics: string[];
  confidence: number;
}

type EmotionId =
  | 'happiness'
  | 'sadness'
  | 'fear'
  | 'anxiety'
  | 'anger'
  | 'guilt'
  | 'shame'
  | 'hope'
  | 'stress'
  | 'gratitude';

interface EmotionLexicon {
  id: EmotionId;
  keywords: string[];
}

const EMOTION_LEXICONS: Record<string, EmotionLexicon[]> = {
  'pt-BR': [
    { id: 'anxiety', keywords: ['ansiedade', 'ansioso', 'ansiosa', 'preocupado', 'preocupada', 'nervoso', 'nervosa', 'inquieto', 'inquieta'] },
    { id: 'fear', keywords: ['medo', 'temor', 'assustado', 'assustada', 'receio'] },
    { id: 'sadness', keywords: ['triste', 'tristeza', 'chorar', 'chorei', 'melancolia', 'desanimado', 'desanimada', 'vazio'] },
    { id: 'happiness', keywords: ['feliz', 'alegre', 'contente', 'animado', 'animada', 'satisfeito', 'satisfeita'] },
    { id: 'gratitude', keywords: ['grato', 'grata', 'gratidão', 'agradecido', 'agradecida'] },
    { id: 'anger', keywords: ['raiva', 'irritado', 'irritada', 'bravo', 'brava', 'frustração', 'frustrado', 'frustrada'] },
    { id: 'guilt', keywords: ['culpa', 'culpado', 'culpada', 'arrependido', 'arrependida'] },
    { id: 'shame', keywords: ['vergonha', 'envergonhado', 'envergonhada'] },
    { id: 'hope', keywords: ['esperança', 'esperançoso', 'otimista', 'confiante', 'fé'] },
    { id: 'stress', keywords: ['estresse', 'estressado', 'estressada', 'sobrecarregado', 'sobrecarregada', 'exausto', 'exausta', 'cansado', 'cansada'] },
  ],
  en: [
    { id: 'anxiety', keywords: ['anxiety', 'anxious', 'worried', 'nervous', 'uneasy'] },
    { id: 'fear', keywords: ['fear', 'afraid', 'scared', 'terrified'] },
    { id: 'sadness', keywords: ['sad', 'sadness', 'cry', 'crying', 'down', 'empty', 'lonely'] },
    { id: 'happiness', keywords: ['happy', 'joy', 'glad', 'content', 'excited'] },
    { id: 'gratitude', keywords: ['grateful', 'gratitude', 'thankful', 'thanks'] },
    { id: 'anger', keywords: ['angry', 'anger', 'mad', 'frustrated', 'irritated'] },
    { id: 'guilt', keywords: ['guilt', 'guilty', 'regret'] },
    { id: 'shame', keywords: ['shame', 'ashamed', 'embarrassed'] },
    { id: 'hope', keywords: ['hope', 'hopeful', 'optimistic', 'confident'] },
    { id: 'stress', keywords: ['stress', 'stressed', 'overwhelmed', 'exhausted', 'tired', 'burned out'] },
  ],
  es: [
    { id: 'anxiety', keywords: ['ansiedad', 'ansioso', 'ansiosa', 'preocupado', 'preocupada', 'nervioso', 'nerviosa'] },
    { id: 'fear', keywords: ['miedo', 'temor', 'asustado', 'asustada'] },
    { id: 'sadness', keywords: ['triste', 'tristeza', 'llorar', 'lloré', 'vacío', 'solo', 'sola'] },
    { id: 'happiness', keywords: ['feliz', 'alegre', 'contento', 'contenta', 'animado', 'animada'] },
    { id: 'gratitude', keywords: ['grato', 'grata', 'gratitud', 'agradecido', 'agradecida'] },
    { id: 'anger', keywords: ['rabia', 'enojado', 'enojada', 'frustrado', 'frustrada', 'irritado', 'irritada'] },
    { id: 'guilt', keywords: ['culpa', 'culpable', 'arrepentido', 'arrepentida'] },
    { id: 'shame', keywords: ['vergüenza', 'avergonzado', 'avergonzada'] },
    { id: 'hope', keywords: ['esperanza', 'esperanzado', 'optimista', 'confiado', 'confiada'] },
    { id: 'stress', keywords: ['estrés', 'estresado', 'estresada', 'agotado', 'agotada', 'cansado', 'cansada'] },
  ],
};

const TOPIC_LEXICONS: Record<string, { id: string; keywords: string[] }[]> = {
  'pt-BR': [
    { id: 'work', keywords: ['trabalho', 'emprego', 'chefe', 'reunião', 'projeto', 'escritório'] },
    { id: 'family', keywords: ['família', 'mãe', 'pai', 'filho', 'filha', 'irmão', 'irmã', 'casa'] },
    { id: 'relationship', keywords: ['relacionamento', 'parceiro', 'parceira', 'namoro', 'casamento', 'amor'] },
    { id: 'health', keywords: ['saúde', 'dor', 'sono', 'dormir', 'exercício', 'médico'] },
    { id: 'financial', keywords: ['dinheiro', 'finanças', 'conta', 'dívida', 'salário'] },
    { id: 'study', keywords: ['estudo', 'faculdade', 'prova', 'aula', 'aprendizado'] },
    { id: 'leisure', keywords: ['lazer', 'descanso', 'viagem', 'hobby', 'filme', 'música'] },
  ],
  en: [
    { id: 'work', keywords: ['work', 'job', 'boss', 'meeting', 'project', 'office'] },
    { id: 'family', keywords: ['family', 'mother', 'father', 'son', 'daughter', 'sibling', 'home'] },
    { id: 'relationship', keywords: ['relationship', 'partner', 'dating', 'marriage', 'love'] },
    { id: 'health', keywords: ['health', 'pain', 'sleep', 'exercise', 'doctor'] },
    { id: 'financial', keywords: ['money', 'finance', 'bill', 'debt', 'salary'] },
    { id: 'study', keywords: ['study', 'college', 'exam', 'class', 'learning'] },
    { id: 'leisure', keywords: ['leisure', 'rest', 'travel', 'hobby', 'movie', 'music'] },
  ],
  es: [
    { id: 'work', keywords: ['trabajo', 'empleo', 'jefe', 'reunión', 'proyecto', 'oficina'] },
    { id: 'family', keywords: ['familia', 'madre', 'padre', 'hijo', 'hija', 'hermano', 'hermana', 'casa'] },
    { id: 'relationship', keywords: ['relación', 'pareja', 'novio', 'novia', 'matrimonio', 'amor'] },
    { id: 'health', keywords: ['salud', 'dolor', 'sueño', 'dormir', 'ejercicio', 'médico'] },
    { id: 'financial', keywords: ['dinero', 'finanzas', 'cuenta', 'deuda', 'salario'] },
    { id: 'study', keywords: ['estudio', 'universidad', 'examen', 'clase', 'aprendizaje'] },
    { id: 'leisure', keywords: ['ocio', 'descanso', 'viaje', 'hobby', 'película', 'música'] },
  ],
};

function resolveLang(locale: string): 'pt-BR' | 'en' | 'es' {
  if (locale.startsWith('pt')) return 'pt-BR';
  if (locale.startsWith('es')) return 'es';
  return 'en';
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
}

function detectMatches(text: string, lexicons: { id: string; keywords: string[] }[]): string[] {
  const norm = normalize(text);
  const found: string[] = [];
  for (const lex of lexicons) {
    if (lex.keywords.some((kw) => norm.includes(normalize(kw)))) {
      found.push(lex.id);
    }
  }
  return found;
}

function extractSnippet(text: string, maxLen = 120): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  const cut = cleaned.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}

function buildSummary(
  lang: 'pt-BR' | 'en' | 'es',
  emotions: string[],
  topics: string[],
  snippet: string,
): string {
  const emotionLabels: Record<string, Record<string, string>> = {
    'pt-BR': {
      anxiety: 'ansiedade',
      fear: 'medo',
      sadness: 'tristeza',
      happiness: 'alegria',
      gratitude: 'gratidão',
      anger: 'frustração',
      guilt: 'culpa',
      shame: 'vergonha',
      hope: 'esperança',
      stress: 'estresse',
    },
    en: {
      anxiety: 'anxiety',
      fear: 'fear',
      sadness: 'sadness',
      happiness: 'happiness',
      gratitude: 'gratitude',
      anger: 'frustration',
      guilt: 'guilt',
      shame: 'shame',
      hope: 'hope',
      stress: 'stress',
    },
    es: {
      anxiety: 'ansiedad',
      fear: 'miedo',
      sadness: 'tristeza',
      happiness: 'alegría',
      gratitude: 'gratitud',
      anger: 'frustración',
      guilt: 'culpa',
      shame: 'vergüenza',
      hope: 'esperanza',
      stress: 'estrés',
    },
  };

  const labels = emotionLabels[lang];
  const topEmotion = emotions[0] ? labels[emotions[0]] ?? emotions[0] : null;
  const topicHint = topics[0] ?? null;

  if (lang === 'en') {
    if (topEmotion && topicHint) {
      return `Your entry touches on ${topicHint} and carries tones of ${topEmotion}. "${snippet}"`;
    }
    if (topEmotion) {
      return `I notice ${topEmotion} in what you wrote: "${snippet}"`;
    }
    return `You shared an important moment: "${snippet}"`;
  }
  if (lang === 'es') {
    if (topEmotion && topicHint) {
      return `Tu entrada habla de ${topicHint} y muestra matices de ${topEmotion}. "${snippet}"`;
    }
    if (topEmotion) {
      return `Percibo ${topEmotion} en lo que escribiste: "${snippet}"`;
    }
    return `Compartiste un momento importante: "${snippet}"`;
  }
  if (topEmotion && topicHint) {
    return `Seu registro fala de ${topicHint} e traz tons de ${topEmotion}. "${snippet}"`;
  }
  if (topEmotion) {
    return `Percebo ${topEmotion} no que você escreveu: "${snippet}"`;
  }
  return `Você registrou um momento importante: "${snippet}"`;
}

function buildSuggestions(lang: 'pt-BR' | 'en' | 'es', emotions: string[], topics: string[]): string[] {
  const suggestions: string[] = [];
  const primary = emotions[0];

  const byEmotion: Record<string, Record<'pt-BR' | 'en' | 'es', string>> = {
    anxiety: {
      'pt-BR': 'O que está mais fora do seu controle neste momento?',
      en: 'What feels most out of your control right now?',
      es: '¿Qué se siente más fuera de tu control ahora?',
    },
    sadness: {
      'pt-BR': 'Que pequeno cuidado você pode oferecer a si mesmo hoje?',
      en: 'What small act of care could you offer yourself today?',
      es: '¿Qué pequeño cuidado podrías darte hoy?',
    },
    stress: {
      'pt-BR': 'Onde você pode aliviar a carga, mesmo que um pouco?',
      en: 'Where could you lighten the load, even slightly?',
      es: '¿Dónde podrías aliviar la carga, aunque sea un poco?',
    },
    anger: {
      'pt-BR': 'O que você precisava que fosse diferente nesta situação?',
      en: 'What did you need to be different in this situation?',
      es: '¿Qué necesitabas que fuera diferente en esta situación?',
    },
    happiness: {
      'pt-BR': 'O que contribuiu para esse momento positivo?',
      en: 'What contributed to this positive moment?',
      es: '¿Qué contribuyó a este momento positivo?',
    },
    hope: {
      'pt-BR': 'Qual próximo passo pequeno sustenta essa esperança?',
      en: 'What small next step supports this hope?',
      es: '¿Qué pequeño paso sostiene esta esperanza?',
    },
  };

  if (primary && byEmotion[primary]) {
    suggestions.push(byEmotion[primary][lang]);
  }

  const generic: Record<'pt-BR' | 'en' | 'es', string> = {
    'pt-BR': 'Que padrão você percebe se olhar este registro com gentileza?',
    en: 'What pattern do you notice when you look at this entry with kindness?',
    es: '¿Qué patrón notas si miras este registro con amabilidad?',
  };
  suggestions.push(generic[lang]);

  if (topics.includes('work')) {
    const workQ: Record<'pt-BR' | 'en' | 'es', string> = {
      'pt-BR': 'Como o trabalho está afetando seu equilíbrio emocional?',
      en: 'How is work affecting your emotional balance?',
      es: '¿Cómo está el trabajo afectando tu equilibrio emocional?',
    };
    suggestions.push(workQ[lang]);
  }

  return suggestions.slice(0, 3);
}

export function analyzeJournalEntry(text: string, locale: string): ReflectiveAnalysis {
  const lang = resolveLang(locale);
  const trimmed = text.trim();

  if (!trimmed || trimmed.length < 3) {
    const empty: Record<'pt-BR' | 'en' | 'es', ReflectiveAnalysis> = {
      'pt-BR': {
        summary: 'Registro muito curto para análise detalhada. Tente escrever um pouco mais sobre como se sente.',
        emotions: ['reflection'],
        suggestions: ['O que você gostaria de explorar com mais profundidade?'],
        topics: [],
        confidence: 0.35,
      },
      en: {
        summary: 'Entry too short for detailed analysis. Try writing a bit more about how you feel.',
        emotions: ['reflection'],
        suggestions: ['What would you like to explore more deeply?'],
        topics: [],
        confidence: 0.35,
      },
      es: {
        summary: 'Entrada muy corta para un análisis detallado. Intenta escribir un poco más sobre cómo te sientes.',
        emotions: ['reflection'],
        suggestions: ['¿Qué te gustaría explorar con más profundidad?'],
        topics: [],
        confidence: 0.35,
      },
    };
    return empty[lang];
  }

  const emotions = detectMatches(trimmed, EMOTION_LEXICONS[lang] ?? EMOTION_LEXICONS['pt-BR']);
  const topics = detectMatches(trimmed, TOPIC_LEXICONS[lang] ?? TOPIC_LEXICONS['pt-BR']);
  const snippet = extractSnippet(trimmed);
  const finalEmotions = emotions.length > 0 ? emotions : ['reflection'];
  const confidence = Math.min(0.92, 0.45 + emotions.length * 0.12 + topics.length * 0.08);

  return {
    summary: buildSummary(lang, finalEmotions, topics, snippet),
    emotions: finalEmotions,
    suggestions: buildSuggestions(lang, finalEmotions, topics),
    topics,
    confidence,
  };
}
