export type DailyPeriod = 'morning' | 'evening';
export type JournalPeriod = 'morning' | 'afternoon' | 'evening';
export type EntryType = 'free' | 'event' | 'audio_transcript';
export type GoalStatus = 'pending' | 'done' | 'partial' | 'not_done';
export type MetricSource = 'manual' | 'watch' | 'audio_analysis';
export type HealthSource = 'healthkit' | 'health_connect' | 'manual';
export type InsightType =
  | 'emotion_pattern'
  | 'cognitive_distortion'
  | 'habit_correlation'
  | 'behavior_pattern'
  | 'weekly_summary'
  | 'suggestion';
export type SummaryPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type MemoryType = 'episodic' | 'semantic' | 'pattern' | 'strategy';
export type JournalTag =
  | 'work'
  | 'family'
  | 'training'
  | 'study'
  | 'financial'
  | 'relationship'
  | 'health'
  | 'leisure'
  | 'other';
export type EmotionName =
  | 'happiness'
  | 'sadness'
  | 'fear'
  | 'anxiety'
  | 'anger'
  | 'guilt'
  | 'shame'
  | 'hope';
export type CognitiveDistortionType =
  | 'catastrophizing'
  | 'overgeneralization'
  | 'all_or_nothing'
  | 'mind_reading'
  | 'personalization'
  | 'negative_filter';

export interface MorningContent {
  wakeFeeling: number;
  sleepQuality: number;
  gratitude?: string[];
  mainGoal: string;
  possibleObstacle?: string;
  plannedReaction?: string;
}

export interface EveningContent {
  dayRating: number;
  biggestWin?: string;
  biggestMistake?: string;
  learned?: string;
  improveTomorrow?: string;
}

export interface DailyEntry {
  id: string;
  date: string;
  period: DailyPeriod;
  content: MorningContent | EveningContent;
  createdAt: string;
  updatedAt: string;
}

export interface EmotionalMetrics {
  id: string;
  entryId?: string;
  date: string;
  mood: number;
  anxiety: number;
  stress: number;
  energy: number;
  sleepQuality?: number;
  source: MetricSource;
  recordedAt: string;
}

export interface DailyGoal {
  id: string;
  date: string;
  text: string;
  status: GoalStatus;
  createdAt: string;
  updatedAt: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  period: JournalPeriod;
  body: string;
  entryType: EntryType;
  tags: JournalTag[];
  createdAt: string;
  updatedAt: string;
}

export interface Workout {
  type: string;
  durationMinutes: number;
  calories?: number;
}

export interface HealthSnapshot {
  id: string;
  date: string;
  sleepHours?: number;
  sleepStart?: string;
  sleepEnd?: string;
  steps?: number;
  activeMinutes?: number;
  restingHr?: number;
  avgHr?: number;
  workouts: Workout[];
  source: HealthSource;
  syncedAt: string;
}

export interface InsightEvidence {
  entryId: string;
  excerpt: string;
  date: string;
}

export interface Insight {
  id: string;
  type: InsightType;
  content: string;
  confidence: number;
  evidence: InsightEvidence[];
  entryIds: string[];
  dateRangeStart?: string;
  dateRangeEnd?: string;
  dismissed: boolean;
  createdAt: string;
}

export interface WellbeingIndices {
  wellbeing: number;
  anxiety: number;
  resilience: number;
  discipline: number;
  selfConfidence: number;
  emotionalBalance: number;
  burnout: number;
  personalGrowth: number;
}

export interface Summary {
  id: string;
  periodType: SummaryPeriod;
  periodStart: string;
  periodEnd: string;
  content: string;
  indices: WellbeingIndices;
  locale: string;
  createdAt: string;
}

export interface ConsolidatedMemory {
  id: string;
  memoryType: MemoryType;
  content: string;
  metadata: Record<string, unknown>;
  embeddingId?: string;
  consolidatedAt: string;
  validUntil?: string;
}

export type LocaleMode = 'device' | 'manual';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface LocaleSettings {
  localeMode: LocaleMode;
  locale: string;
}

export interface UserSettings {
  onboardingCompleted: boolean;
  morningReminderTime: string;
  eveningReminderTime: string;
  notificationsEnabled: boolean;
  biometricLock: boolean;
  disclaimerAcceptedAt?: string;
  localeMode: LocaleMode;
  locale: string;
  llmModelVersion?: string;
  embeddingModelVersion?: string;
  pinEnabled: boolean;
  themeMode: ThemeMode;
  adsEnabled: boolean;
  adsPersonalized: boolean;
}
