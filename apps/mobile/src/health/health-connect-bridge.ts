import { Platform } from 'react-native';
import type { HealthBridge, SleepSession, WorkoutSession } from './health-bridge';
import { MockHealthBridge } from './health-bridge';

/**
 * Android Health Connect bridge.
 * Uses native module when available in dev client; otherwise returns empty data.
 */
export class HealthConnectBridge implements HealthBridge {
  private mock = new MockHealthBridge();
  private nativeModule: {
    initialize: () => Promise<boolean>;
    requestPermission: (permissions: string[]) => Promise<boolean>;
    readRecords: (type: string, from: string, to: string) => Promise<unknown[]>;
  } | null = null;

  constructor() {
    if (Platform.OS === 'android') {
      try {
        // Optional native module — present only in dev client builds with Health Connect
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        this.nativeModule = require('react-native-health-connect');
      } catch {
        this.nativeModule = null;
      }
    }
  }

  async isAvailable(): Promise<boolean> {
    if (!this.nativeModule) return Platform.OS === 'android';
    try {
      return await this.nativeModule.initialize();
    } catch {
      return false;
    }
  }

  async requestPermissions(): Promise<boolean> {
    if (!this.nativeModule) return this.mock.requestPermissions();
    try {
      return await this.nativeModule.requestPermission([
        'SleepSession',
        'Steps',
        'ExerciseSession',
      ]);
    } catch {
      return false;
    }
  }

  async getSleep(from: string, to: string): Promise<SleepSession[]> {
    if (!this.nativeModule) return this.mock.getSleep(from, to);
    try {
      const records = await this.nativeModule.readRecords('SleepSession', from, to);
      return (records as { startTime: string; endTime: string }[]).map((r) => {
        const start = new Date(r.startTime);
        const end = new Date(r.endTime);
        const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        return { date: start.toISOString().slice(0, 10), hours: Math.round(hours * 10) / 10 };
      });
    } catch {
      return [];
    }
  }

  async getSteps(from: string, to: string): Promise<number> {
    if (!this.nativeModule) return this.mock.getSteps(from, to);
    try {
      const records = await this.nativeModule.readRecords('Steps', from, to);
      return (records as { count: number }[]).reduce((sum, r) => sum + (r.count ?? 0), 0);
    } catch {
      return 0;
    }
  }

  async getWorkouts(from: string, to: string): Promise<WorkoutSession[]> {
    if (!this.nativeModule) return this.mock.getWorkouts(from, to);
    try {
      const records = await this.nativeModule.readRecords('ExerciseSession', from, to);
      return (records as { startTime: string; exerciseType: string; endTime: string }[]).map((r) => {
        const start = new Date(r.startTime);
        const end = new Date(r.endTime);
        return {
          date: start.toISOString().slice(0, 10),
          type: r.exerciseType,
          durationMinutes: Math.round((end.getTime() - start.getTime()) / 60000),
        };
      });
    } catch {
      return [];
    }
  }
}

export function createHealthBridge(): HealthBridge {
  if (Platform.OS === 'android') return new HealthConnectBridge();
  return new MockHealthBridge();
}
