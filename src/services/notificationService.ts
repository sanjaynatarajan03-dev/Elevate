import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import type * as NotificationsType from 'expo-notifications';
import { DeadlineItem } from '@/types/deadlines';
import { NotificationPreferences } from '@/types/notifications';

type NotificationsModule = typeof NotificationsType;

let cachedNotifications: NotificationsModule | null | undefined;
let handlerRegistered = false;

export function isExpoGo(): boolean {
  return (
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
    Constants.appOwnership === 'expo'
  );
}

function getNotificationsModule(): NotificationsModule | null {
  if (cachedNotifications !== undefined) return cachedNotifications;
  if (isExpoGo()) {
    cachedNotifications = null;
    return null;
  }
  try {
    // Lazy-load so environments without ExpoApplication do not crash at startup.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-notifications') as NotificationsModule;
    cachedNotifications = mod;
    if (!handlerRegistered) {
      mod.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
      handlerRegistered = true;
    }
    return mod;
  } catch {
    cachedNotifications = null;
    return null;
  }
}

export async function setupNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  await Promise.all([
    Notifications.setNotificationChannelAsync('deadlines', {
      name: 'Deadline Reminders',
      importance: Notifications.AndroidImportance.HIGH,
    }),
    Notifications.setNotificationChannelAsync('attendance', {
      name: 'Attendance Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    }),
    Notifications.setNotificationChannelAsync('habits', {
      name: 'Habit Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    }),
  ]);
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const Notifications = getNotificationsModule();
    if (!Notifications) return false;
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function syncScheduledNotifications(params: {
  preferences: NotificationPreferences;
  deadlines: DeadlineItem[];
  hasUnmarkedAttendanceToday: boolean;
  hasIncompleteHabitsToday: boolean;
}): Promise<void> {
  try {
    const Notifications = getNotificationsModule();
    if (!Notifications) return;
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (!params.preferences.enabled) return;

    const granted = await requestNotificationPermission();
    if (!granted) return;

    await setupNotificationChannels();

    // 1. Deadline reminders (9:00 AM on due date for active deadlines in the future)
    if (params.preferences.deadlineReminders) {
      const now = Date.now();
      for (const dl of params.deadlines) {
        if (dl.status === 'Completed') continue;
        const [y, m, d] = dl.dueDate.split('-').map(Number);
        const triggerDate = new Date(y, m - 1, d, 9, 0, 0);
        if (triggerDate.getTime() > now) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `Deadline Due: ${dl.title}`,
              body: `${dl.category} • Priority: ${dl.priority}`,
              data: { route: '/(tabs)/deadlines' },
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: triggerDate,
              channelId: 'deadlines',
            },
          });
        }
      }
    }

    // 2. Daily Attendance reminder (only if today's attendance is unmarked)
    if (params.preferences.attendanceReminders && params.hasUnmarkedAttendanceToday) {
      const triggerDate = new Date();
      triggerDate.setHours(
        params.preferences.attendanceHour,
        params.preferences.attendanceMinute,
        0,
        0
      );
      if (triggerDate.getTime() > Date.now()) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Mark Today’s Attendance',
            body: 'You have unmarked classes today. Tap to update your attendance.',
            data: { route: '/(tabs)/attendance' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: triggerDate,
            channelId: 'attendance',
          },
        });
      }
    }

    // 3. Daily Habit reminder (only if incomplete active habits exist)
    if (params.preferences.habitReminders && params.hasIncompleteHabitsToday) {
      const triggerDate = new Date();
      triggerDate.setHours(
        params.preferences.habitHour,
        params.preferences.habitMinute,
        0,
        0
      );
      if (triggerDate.getTime() > Date.now()) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '1% Better Habit Check-in',
            body: 'You still have daily habits left to complete today.',
            data: { route: '/(tabs)/progress' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: triggerDate,
            channelId: 'habits',
          },
        });
      }
    }
    // 4. Weekly Friday 5:00 PM reminder for Saturday working-day confirmation
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Is tomorrow a working day? 📚',
        body: 'Open Elevate to update your Saturday timetable and attendance.',
        data: { route: '/(tabs)/attendance' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: 6, // 1=Sun .. 6=Fri
        hour: 17,
        minute: 0,
        channelId: 'attendance',
      },
    });
  } catch {
    // Graceful no-op if notifications are unavailable on simulator/web
  }
}
