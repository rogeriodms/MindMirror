import type { EmotionalMetrics, GoalStatus, WellbeingIndices } from '../types/index.js';

export interface MetricsDayInput {
  date: string;
  metrics: EmotionalMetrics[];
  morningDone: boolean;
  goalStatus?: GoalStatus;
}

export function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function stddev(nums: number[]): number {
  if (nums.length < 2) return 0;
  const mean = average(nums);
  const variance = nums.reduce((sum, n) => sum + (n - mean) ** 2, 0) / nums.length;
  return Math.sqrt(variance);
}

export function calculateWellbeingIndices(days: MetricsDayInput[]): WellbeingIndices {
  const allMetrics = days.flatMap((d) => d.metrics);
  if (allMetrics.length === 0) {
    return {
      wellbeing: 0,
      anxiety: 0,
      resilience: 0,
      discipline: 0,
      selfConfidence: 0,
      emotionalBalance: 0,
      burnout: 0,
      personalGrowth: 0,
    };
  }

  const moods = allMetrics.map((m) => m.mood);
  const anxieties = allMetrics.map((m) => m.anxiety);
  const stresses = allMetrics.map((m) => m.stress);
  const energies = allMetrics.map((m) => m.energy);
  const sleeps = allMetrics.map((m) => m.sleepQuality ?? 5);

  const avgMood = average(moods);
  const avgAnxiety = average(anxieties);
  const avgStress = average(stresses);
  const avgEnergy = average(energies);
  const avgSleep = average(sleeps);

  const wellbeing = (avgMood + avgEnergy + (10 - avgAnxiety)) / 3;
  const anxiety = (avgAnxiety + avgStress) / 2;
  const energy = avgEnergy;

  const morningRate = days.length ? days.filter((d) => d.morningDone).length / days.length : 0;
  const goalDoneRate = days.filter((d) => d.goalStatus === 'done').length / Math.max(days.length, 1);
  const discipline = ((morningRate + goalDoneRate) / 2) * 10;

  const emotionalBalance = Math.max(0, 10 - stddev([...moods, ...anxieties, ...stresses]));

  const lowSleepDays = allMetrics.filter((m) => (m.sleepQuality ?? 5) < 5).length;
  const burnout = Math.min(10, (lowSleepDays / Math.max(allMetrics.length, 1)) * 10 * 0.5 + (avgStress / 10) * 5 + ((10 - avgEnergy) / 10) * 5);

  const firstHalf = moods.slice(0, Math.floor(moods.length / 2));
  const secondHalf = moods.slice(Math.floor(moods.length / 2));
  const personalGrowth = secondHalf.length && firstHalf.length
    ? Math.max(0, Math.min(10, average(secondHalf) - average(firstHalf) + 5))
    : 5;

  const resilience = emotionalBalance * 0.6 + (10 - burnout) * 0.4;

  return {
    wellbeing: round1(wellbeing),
    anxiety: round1(anxiety),
    resilience: round1(resilience),
    discipline: round1(discipline),
    selfConfidence: round1(avgMood),
    emotionalBalance: round1(emotionalBalance),
    burnout: round1(burnout),
    personalGrowth: round1(personalGrowth),
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export interface DeterministicPattern {
  id: string;
  messageKey: string;
  params?: Record<string, string | number>;
}

export function detectDeterministicPatterns(days: MetricsDayInput[]): DeterministicPattern[] {
  const patterns: DeterministicPattern[] = [];
  const allMetrics = days.flatMap((d) => d.metrics);
  if (allMetrics.length < 3) return patterns;

  const lowSleep = allMetrics.filter((m) => (m.sleepQuality ?? 5) < 5);
  if (lowSleep.length >= 2) {
    const avgAnxiety = average(lowSleep.map((m) => m.anxiety));
    const normalAnxiety = average(
      allMetrics.filter((m) => (m.sleepQuality ?? 5) >= 5).map((m) => m.anxiety),
    );
    if (avgAnxiety > normalAnxiety) {
      patterns.push({ id: 'low_sleep_anxiety', messageKey: 'patterns.lowSleepAnxiety' });
    }
  }

  const highStress = allMetrics.filter((m) => m.stress >= 7);
  if (highStress.length >= 2) {
    patterns.push({ id: 'high_stress', messageKey: 'patterns.highStress', params: { count: highStress.length } });
  }

  const avgMood = average(allMetrics.map((m) => m.mood));
  if (avgMood >= 7) {
    patterns.push({ id: 'positive_mood', messageKey: 'patterns.positiveMood', params: { avg: avgMood.toFixed(1) } });
  }

  return patterns;
}
