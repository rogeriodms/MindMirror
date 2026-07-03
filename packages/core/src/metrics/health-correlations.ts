import type { EmotionalMetrics } from '../types/index.js';

export interface HealthCorrelation {
  id: string;
  messageKey: string;
  params?: Record<string, string | number>;
  strength: 'weak' | 'moderate' | 'strong';
}

export interface HealthCorrelationInput {
  metrics: EmotionalMetrics[];
  healthSnapshots: HealthSnapshotInput[];
}

export interface HealthSnapshotInput {
  date: string;
  sleepHours: number | null;
  steps: number | null;
  activeMinutes: number | null;
}

function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function detectHealthCorrelations(input: HealthCorrelationInput): HealthCorrelation[] {
  const results: HealthCorrelation[] = [];
  const { metrics, healthSnapshots } = input;
  if (metrics.length < 3 || healthSnapshots.length < 2) return results;

  const metricsByDate = new Map(metrics.map((m) => [m.date, m]));
  const paired = healthSnapshots
    .map((h) => ({ health: h, metric: metricsByDate.get(h.date) }))
    .filter((p): p is { health: HealthSnapshotInput; metric: EmotionalMetrics } => !!p.metric);

  if (paired.length < 2) return results;

  const lowSleep = paired.filter((p) => (p.health.sleepHours ?? 8) < 6);
  if (lowSleep.length >= 2) {
    const lowSleepAnxiety = average(lowSleep.map((p) => p.metric.anxiety));
    const normalAnxiety = average(
      paired.filter((p) => (p.health.sleepHours ?? 8) >= 6).map((p) => p.metric.anxiety),
    );
    if (lowSleepAnxiety > normalAnxiety + 0.5) {
      results.push({
        id: 'sleep_anxiety',
        messageKey: 'healthCorrelations.lowSleepAnxiety',
        strength: lowSleepAnxiety > normalAnxiety + 1.5 ? 'strong' : 'moderate',
      });
    }
  }

  const withWorkouts = paired.filter((p) => (p.health.activeMinutes ?? 0) >= 30);
  if (withWorkouts.length >= 2) {
    const workoutMood = average(withWorkouts.map((p) => p.metric.mood));
    const restMood = average(
      paired.filter((p) => (p.health.activeMinutes ?? 0) < 30).map((p) => p.metric.mood),
    );
    if (workoutMood > restMood + 0.5) {
      results.push({
        id: 'workout_mood',
        messageKey: 'healthCorrelations.workoutMood',
        params: { diff: (workoutMood - restMood).toFixed(1) },
        strength: workoutMood > restMood + 1.5 ? 'strong' : 'moderate',
      });
    }
  }

  const highSteps = paired.filter((p) => (p.health.steps ?? 0) >= 6000);
  if (highSteps.length >= 2) {
    const stepsEnergy = average(highSteps.map((p) => p.metric.energy));
    const lowStepsEnergy = average(
      paired.filter((p) => (p.health.steps ?? 0) < 6000).map((p) => p.metric.energy),
    );
    if (stepsEnergy > lowStepsEnergy + 0.5) {
      results.push({
        id: 'steps_energy',
        messageKey: 'healthCorrelations.stepsEnergy',
        strength: 'moderate',
      });
    }
  }

  return results;
}
