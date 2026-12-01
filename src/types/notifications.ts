export type NotificationCategory = 'Deadline' | 'Attendance' | 'Habit' | 'System';

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  category: NotificationCategory;
  date: string; // ISO string
  read: boolean;
  targetRoute?: string;
}

export interface NotificationPreferences {
  enabled: boolean;
  deadlineReminders: boolean;
  attendanceReminders: boolean;
  habitReminders: boolean;
  attendanceHour: number; // 0-23, default 17 (5 PM)
  attendanceMinute: number;
  habitHour: number; // 0-23, default 20 (8 PM)
  habitMinute: number;
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  enabled: true,
  deadlineReminders: true,
  attendanceReminders: true,
  habitReminders: true,
  attendanceHour: 17,
  attendanceMinute: 0,
  habitHour: 20,
  habitMinute: 0,
};
