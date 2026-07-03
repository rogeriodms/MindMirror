import * as Notifications from 'expo-notifications';
import { getResourcesForLocale } from '@mindmirror/core';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function parseTime(time: string): { hour: number; minute: number } {
  const [h, m] = time.split(':').map(Number);
  return { hour: h ?? 8, minute: m ?? 0 };
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleMorningReminder(time: string, locale: string): Promise<void> {
  const { hour, minute } = parseTime(time);
  const resources = getResourcesForLocale(locale);
  const notif = resources.notifications as { morning: { title: string; body: string } };

  await Notifications.scheduleNotificationAsync({
    content: {
      title: notif.morning.title,
      body: notif.morning.body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function scheduleEveningReminder(time: string, locale: string): Promise<void> {
  const { hour, minute } = parseTime(time);
  const resources = getResourcesForLocale(locale);
  const notif = resources.notifications as { evening: { title: string; body: string } };

  await Notifications.scheduleNotificationAsync({
    content: {
      title: notif.evening.title,
      body: notif.evening.body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function rescheduleAllReminders(
  morningTime: string,
  eveningTime: string,
  locale: string,
): Promise<boolean> {
  const granted = await ensureNotificationPermissions();
  if (!granted) return false;

  await cancelAllReminders();
  await scheduleMorningReminder(morningTime, locale);
  await scheduleEveningReminder(eveningTime, locale);
  return true;
}
