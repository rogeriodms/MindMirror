import { rescheduleAllReminders, cancelAllReminders } from './scheduler';

export { cancelAllReminders };

export async function rescheduleNotifications(
  morningTime: string,
  eveningTime: string,
  enabled: boolean,
  locale: string,
): Promise<boolean> {
  if (!enabled) {
    await cancelAllReminders();
    return true;
  }
  return rescheduleAllReminders(morningTime, eveningTime, locale);
}
