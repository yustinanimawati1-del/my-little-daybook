import type { DateFormat, RecurrenceRule } from '../types';

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(dateKey: string, delta: number): string {
  const dt = parseLocalDateKey(dateKey);
  dt.setDate(dt.getDate() + delta);
  return toLocalDateKey(dt);
}

export function formatDateByPreference(dateKey: string, format: DateFormat): string {
  const [y, m, d] = dateKey.split('-');
  if (!y || !m || !d) return dateKey;
  if (format === 'MM/DD/YYYY') return `${m}/${d}/${y}`;
  if (format === 'YYYY-MM-DD') return `${y}-${m}-${d}`;
  return `${d}/${m}/${y}`;
}

export function occursOnDate(
  itemDateKey: string,
  targetDateKey: string,
  recurrence: RecurrenceRule | 'none' | 'daily' | 'weekly' | 'monthly',
): boolean {
  if (targetDateKey === itemDateKey) return true;
  if (recurrence === 'none' || targetDateKey < itemDateKey) return false;

  const start = parseLocalDateKey(itemDateKey);
  const target = parseLocalDateKey(targetDateKey);

  if (recurrence === 'daily') return true;
  if (recurrence === 'weekly') return start.getDay() === target.getDay();
  if (recurrence === 'monthly') return start.getDate() === target.getDate();
  if (recurrence === 'yearly') {
    return start.getMonth() === target.getMonth() && start.getDate() === target.getDate();
  }
  return false;
}

export function calculateHabitStreak(completedDates: string[], todayKey: string): number {
  const set = new Set(completedDates);
  let streak = 0;
  let cursor = set.has(todayKey) ? todayKey : addDays(todayKey, -1);
  while (set.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
