export interface SleepSession {
  date: string;
  hours: number;
}

export interface WorkoutSession {
  date: string;
  type: string;
  durationMinutes: number;
}

export interface HealthBridge {
  isAvailable(): Promise<boolean>;
  requestPermissions(): Promise<boolean>;
  getSleep(from: string, to: string): Promise<SleepSession[]>;
  getSteps(from: string, to: string): Promise<number>;
  getWorkouts(from: string, to: string): Promise<WorkoutSession[]>;
}

export class MockHealthBridge implements HealthBridge {
  async isAvailable(): Promise<boolean> {
    return true;
  }

  async requestPermissions(): Promise<boolean> {
    return true;
  }

  async getSleep(_from: string, _to: string): Promise<SleepSession[]> {
    return [];
  }

  async getSteps(_from: string, _to: string): Promise<number> {
    return 0;
  }

  async getWorkouts(_from: string, _to: string): Promise<WorkoutSession[]> {
    return [];
  }
}

export const healthBridge: HealthBridge = new MockHealthBridge();
