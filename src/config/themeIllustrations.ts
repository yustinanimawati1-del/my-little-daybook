import type { ThemeId } from '../types';

export type IllustrationPageKey =
  | 'daily'
  | 'habits'
  | 'meals'
  | 'notes'
  | 'settings'
  | 'calendar'
  | 'goals'
  | 'budget'
  | 'groceries'
  | 'reminders';

const BASE = import.meta.env.BASE_URL;

/**
 * Per-theme page illustration mapping.
 * - "cozy-bakery-bear" uses the custom transparent PNG set in public/illustrations/.
 * - Other themes ("sakura-garden", "matcha-days", "creamy-cafe") intentionally keep
 *   empty slots so they render their built-in doodles until their own illustration sets are added.
 */
export const THEME_ILLUSTRATIONS: Record<
  ThemeId,
  Partial<Record<IllustrationPageKey, string>>
> = {
  'cozy-bakery-bear': {
    daily: `${BASE}illustrations/daily-planner.png`,
    habits: `${BASE}illustrations/habit-tracker.png`,
    meals: `${BASE}illustrations/meal-planner.png`,
    notes: `${BASE}illustrations/notes-memo.png`,
    settings: `${BASE}illustrations/settings-bear.png`,
    calendar: `${BASE}illustrations/calendar-bear.png`,
    goals: `${BASE}illustrations/goals-jar.png`,
    budget: `${BASE}illustrations/budget-jar.png`,
    groceries: `${BASE}illustrations/grocery-basket.png`,
    reminders: `${BASE}illustrations/reminders-clock.png`,
  },
  'sakura-garden': {},
  'matcha-days': {},
  'creamy-cafe': {},
};

export function getThemePageIllustration(
  theme: ThemeId | string | undefined,
  page: IllustrationPageKey,
): string | null {
  const normalized: ThemeId =
    !theme || theme === 'pastel-kawaii'
      ? 'cozy-bakery-bear'
      : theme === 'sakura-garden' || theme === 'matcha-days' || theme === 'creamy-cafe'
        ? theme
        : 'cozy-bakery-bear';
  return THEME_ILLUSTRATIONS[normalized]?.[page] ?? null;
}
