import type { Repositories } from '../repositories';
import { createHealthBridge } from './health-connect-bridge';
import { todayDateString, daysAgo } from '../utils/date';
import { safeLog } from '../utils/safe-logger';

const healthBridge = createHealthBridge();

export async function syncHealthData(repos: Repositories, days = 7): Promise<number> {
  const available = await healthBridge.isAvailable();
  if (!available) return 0;

  const granted = await healthBridge.requestPermissions();
  if (!granted) return 0;

  const to = todayDateString();
  const from = daysAgo(to, days - 1);
  const sleepSessions = await healthBridge.getSleep(from, to);
  const steps = await healthBridge.getSteps(from, to);
  const workouts = await healthBridge.getWorkouts(from, to);

  let synced = 0;
  for (const session of sleepSessions) {
    await repos.healthSnapshots.upsert({
      date: session.date,
      sleepHours: session.hours,
      steps: null,
      activeMinutes: null,
      source: 'health_connect',
    });
    synced++;
  }

  const workoutMinutes = workouts.reduce((sum, w) => sum + w.durationMinutes, 0);
  if (steps > 0 || workoutMinutes > 0) {
    await repos.healthSnapshots.upsert({
      date: to,
      sleepHours: null,
      steps: steps > 0 ? steps : null,
      activeMinutes: workoutMinutes > 0 ? workoutMinutes : null,
      source: 'health_connect',
    });
    synced++;
  }

  safeLog('health sync complete', { synced, from, to });
  return synced;
}
