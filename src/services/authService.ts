import {
  DEFAULT_WIDGET_ORDER,
  createEmptyPlannerSnapshot,
  createInitialPlannerSnapshot,
} from '../data/seedData';
import type { PlannerSnapshot, UserProfile } from '../types';
import { dbDelete, dbGet, dbSet } from './storage';

interface StoredAccount {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface StoredSession {
  userId: string;
  email: string;
  createdAt: string;
}

const ACCOUNTS_KEY = 'auth:accounts';
const SESSION_KEY = 'auth:session';

function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `local_${Math.abs(hash).toString(36)}`;
}

export function createDefaultProfile(userId: string, email: string, displayName = ''): UserProfile {
  const now = new Date().toISOString();
  return {
    id: userId,
    email,
    displayName,
    avatar: 'bear',
    country: 'Indonesia',
    region: 'DKI Jakarta',
    city: '',
    timezone: 'Asia/Jakarta',
    firstDayOfWeek: 'monday',
    dateFormat: 'DD/MM/YYYY',
    currency: 'IDR',
    language: 'id',
    theme: 'pastel-kawaii',
    fontPairing: 'caveat-nunito',
    fontSize: 'medium',
    cardDensity: 'cozy',
    showDoodles: true,
    onboardingCompleted: false,
    dashboardPreferences: {
      widgetOrder: [...DEFAULT_WIDGET_ORDER],
      hiddenWidgets: [],
    },
    createdAt: now,
    updatedAt: now,
  };
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName?: string,
): Promise<{ user: UserProfile }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const accounts = (await dbGet<StoredAccount[]>(ACCOUNTS_KEY)) ?? [];
  if (accounts.some((a) => a.email === normalizedEmail)) {
    throw new Error('An account with this email already exists. Please sign in.');
  }

  const userId = `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const newAccount: StoredAccount = {
    id: userId,
    email: normalizedEmail,
    passwordHash: simpleHash(password),
    createdAt: new Date().toISOString(),
  };

  await dbSet(ACCOUNTS_KEY, [...accounts, newAccount]);

  const profile = createDefaultProfile(userId, normalizedEmail, displayName ?? '');
  await dbSet(`user:${userId}:profile`, profile);
  await dbSet(`user:${userId}:planner`, createEmptyPlannerSnapshot());
  await dbSet<StoredSession>(SESSION_KEY, {
    userId,
    email: normalizedEmail,
    createdAt: new Date().toISOString(),
  });

  return { user: profile };
}

export async function loginWithEmail(email: string, password: string): Promise<{ user: UserProfile }> {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = (await dbGet<StoredAccount[]>(ACCOUNTS_KEY)) ?? [];
  const account = accounts.find((a) => a.email === normalizedEmail);

  if (!account || account.passwordHash !== simpleHash(password)) {
    throw new Error('Invalid email or password.');
  }

  let profile = await dbGet<UserProfile>(`user:${account.id}:profile`);
  if (!profile) {
    profile = createDefaultProfile(account.id, account.email);
    await dbSet(`user:${account.id}:profile`, profile);
  }

  await dbSet<StoredSession>(SESSION_KEY, {
    userId: account.id,
    email: account.email,
    createdAt: new Date().toISOString(),
  });

  return { user: profile };
}

export async function loginDemoUser(): Promise<{ user: UserProfile }> {
  const demoEmail = 'hana@daybook.local';
  const accounts = (await dbGet<StoredAccount[]>(ACCOUNTS_KEY)) ?? [];
  let demoAccount = accounts.find((a) => a.email === demoEmail);

  if (!demoAccount) {
    const userId = 'usr_demo_hana';
    demoAccount = {
      id: userId,
      email: demoEmail,
      passwordHash: simpleHash('daybook-demo'),
      createdAt: new Date().toISOString(),
    };
    await dbSet(ACCOUNTS_KEY, [...accounts, demoAccount]);
    const profile: UserProfile = {
      ...createDefaultProfile(userId, demoEmail, 'Hana'),
      avatar: 'rabbit',
      country: 'Japan',
      region: 'Tokyo',
      city: 'Shibuya',
      timezone: 'Asia/Tokyo',
      firstDayOfWeek: 'sunday',
      dateFormat: 'YYYY-MM-DD',
      currency: 'JPY',
      theme: 'pastel-kawaii',
      onboardingCompleted: true,
    };
    await dbSet(`user:${userId}:profile`, profile);
    await dbSet(`user:${userId}:planner`, createInitialPlannerSnapshot());
  }

  const profile = (await dbGet<UserProfile>(`user:${demoAccount.id}:profile`))!;
  await dbSet<StoredSession>(SESSION_KEY, {
    userId: demoAccount.id,
    email: demoAccount.email,
    createdAt: new Date().toISOString(),
  });

  return { user: profile };
}

export async function requestPasswordReset(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = (await dbGet<StoredAccount[]>(ACCOUNTS_KEY)) ?? [];
  const account = accounts.find((a) => a.email === normalizedEmail);
  if (!account) {
    throw new Error('No account found with that email address.');
  }
}

export async function resetPassword(email: string, newPassword: string): Promise<void> {
  if (newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters.');
  }
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = (await dbGet<StoredAccount[]>(ACCOUNTS_KEY)) ?? [];
  const idx = accounts.findIndex((a) => a.email === normalizedEmail);
  if (idx === -1) {
    throw new Error('No account found with that email address.');
  }
  const updated = [...accounts];
  updated[idx] = { ...updated[idx], passwordHash: simpleHash(newPassword) };
  await dbSet(ACCOUNTS_KEY, updated);
}

export async function getCurrentSessionUser(): Promise<UserProfile | null> {
  const session = await dbGet<StoredSession>(SESSION_KEY);
  if (!session) return null;
  return await dbGet<UserProfile>(`user:${session.userId}:profile`);
}

export async function saveUserProfile(profile: UserProfile): Promise<UserProfile> {
  const updated: UserProfile = {
    ...profile,
    updatedAt: new Date().toISOString(),
  };
  await dbSet(`user:${profile.id}:profile`, updated);
  return updated;
}

export async function getUserPlannerSnapshot(userId: string): Promise<PlannerSnapshot> {
  const existing = await dbGet<PlannerSnapshot>(`user:${userId}:planner`);
  const initial = createEmptyPlannerSnapshot();
  if (existing) {
    return {
      ...initial,
      ...existing,
      dailyTimeBlocks: existing.dailyTimeBlocks ?? initial.dailyTimeBlocks,
      dailyTasks: existing.dailyTasks ?? initial.dailyTasks,
      dailyJournals: existing.dailyJournals ?? initial.dailyJournals,
      calendarEvents: existing.calendarEvents ?? initial.calendarEvents,
      goalItems: existing.goalItems ?? initial.goalItems,
      habitItems: existing.habitItems ?? initial.habitItems,
      mealPlanItems: existing.mealPlanItems ?? initial.mealPlanItems,
      groceryItems: existing.groceryItems ?? initial.groceryItems,
      budgetTransactions: existing.budgetTransactions ?? initial.budgetTransactions,
      financialGoals: existing.financialGoals ?? initial.financialGoals,
      notesList: existing.notesList ?? initial.notesList,
      reminderItems: existing.reminderItems ?? initial.reminderItems,
    };
  }
  await dbSet(`user:${userId}:planner`, initial);
  return initial;
}

export async function saveUserPlannerSnapshot(
  userId: string,
  snapshot: PlannerSnapshot,
): Promise<void> {
  await dbSet(`user:${userId}:planner`, snapshot);
}

export async function logoutSession(): Promise<void> {
  await dbDelete(SESSION_KEY);
}
