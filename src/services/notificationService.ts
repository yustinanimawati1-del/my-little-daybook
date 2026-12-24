import type { ReminderItem } from '../types';
import { addDays, parseLocalDateKey, toLocalDateKey } from '../utils/dateUtils';

export type BrowserNotificationPermission = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationPermission(): BrowserNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function showBrowserNotification(title: string, body: string): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }
  try {
    new Notification(title, {
      body,
      icon: '/favicon.svg',
      tag: `mld-${title}`,
    });
    return true;
  } catch {
    return false;
  }
}

export function getNextReminderDate(reminder: ReminderItem): string | null {
  if (reminder.repeat === 'none') return null;
  if (reminder.repeat === 'daily') return addDays(reminder.date, 1);
  if (reminder.repeat === 'weekly') return addDays(reminder.date, 7);
  if (reminder.repeat === 'monthly') {
    const dt = parseLocalDateKey(reminder.date);
    dt.setMonth(dt.getMonth() + 1);
    return toLocalDateKey(dt);
  }
  if (reminder.repeat === 'custom') {
    const interval = Math.max(1, reminder.customIntervalDays ?? 2);
    return addDays(reminder.date, interval);
  }
  return null;
}

export function isReminderDueNow(reminder: ReminderItem, now = new Date()): boolean {
  if (reminder.completed) return false;

  if (reminder.snoozedUntil) {
    const snoozeMs = new Date(reminder.snoozedUntil).getTime();
    if (!Number.isNaN(snoozeMs) && now.getTime() < snoozeMs) {
      return false;
    }
  }

  const [y, m, d] = reminder.date.split('-').map(Number);
  const [hh, mm] = reminder.time.split(':').map(Number);
  const dueDate = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0);

  if (now.getTime() < dueDate.getTime()) return false;

  // Prevent re-triggering within the same 5 minutes
  if (reminder.lastTriggeredAt) {
    const lastMs = new Date(reminder.lastTriggeredAt).getTime();
    if (!Number.isNaN(lastMs) && now.getTime() - lastMs < 5 * 60 * 1000) {
      return false;
    }
  }

  return true;
}
