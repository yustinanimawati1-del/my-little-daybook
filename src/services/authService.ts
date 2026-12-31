import type { User as SupabaseUser } from '@supabase/supabase-js';
import {
  DEFAULT_WIDGET_ORDER,
  createEmptyPlannerSnapshot,
  createInitialPlannerSnapshot,
} from '../data/seedData';
import type { PlannerSnapshot, UserProfile } from '../types';
import { dbDelete, dbGet, dbSet } from './storage';
import { isSupabaseConfigured, supabase } from './supabaseClient';

interface StoredAccount {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface StoredSession {
  userId: string;
  email: string;
  provider?: string;
  createdAt: string;
}

interface StoredOtpRecord {
  email: string;
  code: string;
  expiresAt: number;
  used: boolean;
}

const ACCOUNTS_KEY = 'auth:accounts';
const SESSION_KEY = 'auth:session';
const OTP_KEY_PREFIX = 'auth:otp:';
const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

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

export async function requestEmailOtp(email: string): Promise<{ devCode?: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('Masukkan alamat email yang valid (contoh: nama@gmail.com).');
  }

  if (isSupabaseConfigured() && supabase) {
    const { error } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
      options: {
        shouldCreateUser: true,
      },
    });
    if (error) {
      throw new Error(error.message);
    }
    return {};
  }

  // Local 8-digit OTP fallback when Supabase credentials are not configured
  const code = String(Math.floor(10000000 + Math.random() * 90000000));
  const record: StoredOtpRecord = {
    email: normalizedEmail,
    code,
    expiresAt: Date.now() + OTP_EXPIRY_MS,
    used: false,
  };
  await dbSet(`${OTP_KEY_PREFIX}${normalizedEmail}`, record);
  return { devCode: code };
}

export async function verifyEmailOtp(
  email: string,
  token: string,
): Promise<{ user: UserProfile }> {
  const normalizedEmail = email.trim().toLowerCase();
  const cleanCode = token.replace(/\D/g, '');
  if (cleanCode.length !== 8) {
    throw new Error('Masukkan 8 digit kode verifikasi dengan lengkap.');
  }

  if (isSupabaseConfigured() && supabase) {
    const { data, error } = await supabase.auth.verifyOtp({
      email: normalizedEmail,
      token: cleanCode,
      type: 'email',
    });
    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes('expired')) {
        throw new Error('Kode sudah kedaluwarsa. Silakan kirim ulang kode baru.');
      }
      throw new Error('Kode OTP salah atau sudah tidak berlaku. Silakan periksa kembali.');
    }
    if (!data.user) {
      throw new Error('Verifikasi berhasil, namun sesi pengguna tidak ditemukan.');
    }
    const profile = await hydrateSupabaseUser(data.user);
    return { user: profile };
  }

  // Local 8-digit OTP verification
  const record = await dbGet<StoredOtpRecord>(`${OTP_KEY_PREFIX}${normalizedEmail}`);
  if (!record) {
    throw new Error('Kode belum diminta atau sudah kedaluwarsa. Silakan kirim ulang kode.');
  }
  if (record.used) {
    throw new Error('Kode ini sudah pernah digunakan. Silakan kirim ulang kode baru.');
  }
  if (Date.now() > record.expiresAt) {
    throw new Error('Kode sudah kedaluwarsa (lebih dari 10 menit). Silakan kirim ulang kode.');
  }
  if (record.code !== cleanCode) {
    throw new Error('Kode OTP tidak cocok. Periksa kembali 8 angka yang Anda masukkan.');
  }

  await dbSet(`${OTP_KEY_PREFIX}${normalizedEmail}`, { ...record, used: true });

  const accounts = (await dbGet<StoredAccount[]>(ACCOUNTS_KEY)) ?? [];
  let account = accounts.find((a) => a.email === normalizedEmail);
  if (!account) {
    const userId = `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    account = {
      id: userId,
      email: normalizedEmail,
      passwordHash: simpleHash(`otp-${Date.now()}`),
      createdAt: new Date().toISOString(),
    };
    await dbSet(ACCOUNTS_KEY, [...accounts, account]);
    const newProfile = createDefaultProfile(
      userId,
      normalizedEmail,
      normalizedEmail.split('@')[0],
    );
    await dbSet(`user:${userId}:profile`, newProfile);
    await dbSet(`user:${userId}:planner`, createEmptyPlannerSnapshot());
  }

  let profile = await dbGet<UserProfile>(`user:${account.id}:profile`);
  if (!profile) {
    profile = createDefaultProfile(account.id, normalizedEmail);
    await dbSet(`user:${account.id}:profile`, profile);
  }

  await dbSet<StoredSession>(SESSION_KEY, {
    userId: account.id,
    email: account.email,
    provider: 'email_otp',
    createdAt: new Date().toISOString(),
  });

  return { user: profile };
}

export async function hydrateSupabaseUser(sbUser: SupabaseUser): Promise<UserProfile> {
  const userId = sbUser.id;
  const email = (sbUser.email ?? '').toLowerCase();
  const metaName =
    (sbUser.user_metadata?.full_name as string | undefined) ||
    (sbUser.user_metadata?.name as string | undefined) ||
    email.split('@')[0] ||
    '';

  let profile = await dbGet<UserProfile>(`user:${userId}:profile`);
  if (!profile) {
    profile = createDefaultProfile(userId, email, metaName);
    await dbSet(`user:${userId}:profile`, profile);
    const existingPlanner = await dbGet<PlannerSnapshot>(`user:${userId}:planner`);
    if (!existingPlanner) {
      await dbSet(`user:${userId}:planner`, createEmptyPlannerSnapshot());
    }
  }

  await dbSet<StoredSession>(SESSION_KEY, {
    userId,
    email,
    provider: (sbUser.app_metadata?.provider as string | undefined) ?? 'supabase',
    createdAt: new Date().toISOString(),
  });

  return profile;
}

export async function loginGuestUser(): Promise<{ user: UserProfile }> {
  const guestId = 'usr_local_guest';
  const guestEmail = 'tamu@daybook.local';
  let profile = await dbGet<UserProfile>(`user:${guestId}:profile`);
  if (!profile) {
    profile = {
      ...createDefaultProfile(guestId, guestEmail, 'Sahabat Daybook'),
      onboardingCompleted: true,
    };
    await dbSet(`user:${guestId}:profile`, profile);
    await dbSet(`user:${guestId}:planner`, createEmptyPlannerSnapshot());
  }
  await dbSet<StoredSession>(SESSION_KEY, {
    userId: guestId,
    email: guestEmail,
    provider: 'guest',
    createdAt: new Date().toISOString(),
  });
  return { user: profile };
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName?: string,
): Promise<{ user: UserProfile; requiresEmailConfirmation?: boolean }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  if (isSupabaseConfigured() && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: displayName?.trim() || normalizedEmail.split('@')[0],
        },
        emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
      },
    });
    if (error) {
      throw new Error(error.message);
    }
    if (!data.user) {
      throw new Error('Could not create account. Please try again.');
    }
    if (!data.session) {
      throw new Error(
        'Account created! Please check your email to confirm your address before signing in.',
      );
    }
    const profile = await hydrateSupabaseUser(data.user);
    return { user: profile };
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
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  if (isSupabaseConfigured() && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    if (error) {
      throw new Error(error.message);
    }
    if (!data.user) {
      throw new Error('Sign in failed. Please try again.');
    }
    const profile = await hydrateSupabaseUser(data.user);
    return { user: profile };
  }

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
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  if (isSupabaseConfigured() && supabase) {
    const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
    });
    if (error) {
      throw new Error(error.message);
    }
    return;
  }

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
  if (isSupabaseConfigured() && supabase && (typeof navigator === 'undefined' || navigator.onLine)) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      return await hydrateSupabaseUser(data.session.user);
    }
  }

  const session = await dbGet<StoredSession>(SESSION_KEY);
  if (session) {
    const localProfile = await dbGet<UserProfile>(`user:${session.userId}:profile`);
    if (localProfile) return localProfile;
  }

  return null;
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
      calendarDayExtras: existing.calendarDayExtras ?? initial.calendarDayExtras,
      goalItems: existing.goalItems ?? initial.goalItems,
      habitItems: existing.habitItems ?? initial.habitItems,
      mealPlanItems: existing.mealPlanItems ?? initial.mealPlanItems,
      groceryItems: existing.groceryItems ?? initial.groceryItems,
      budgetTransactions: existing.budgetTransactions ?? initial.budgetTransactions,
      financialGoals: existing.financialGoals ?? initial.financialGoals,
      notesList: existing.notesList ?? initial.notesList,
      reminderItems: existing.reminderItems ?? initial.reminderItems,
      cycleTracker: existing.cycleTracker ?? initial.cycleTracker,
      brainDumpItems: existing.brainDumpItems ?? initial.brainDumpItems,
      brainDumpMaps: existing.brainDumpMaps ?? initial.brainDumpMaps,
      visionBoard: existing.visionBoard ?? initial.visionBoard,
      focusSessionsCompleted: existing.focusSessionsCompleted ?? initial.focusSessionsCompleted,
      travelTrips: existing.travelTrips ?? initial.travelTrips,
      travelWorldPlaces: existing.travelWorldPlaces ?? initial.travelWorldPlaces,
      readingList: existing.readingList ?? initial.readingList,
      occasionsList: existing.occasionsList ?? initial.occasionsList,
      recipesList: existing.recipesList ?? initial.recipesList,
      bookJournalEntries: existing.bookJournalEntries ?? initial.bookJournalEntries,
      chatMessages: existing.chatMessages ?? initial.chatMessages,
      studentFolders: existing.studentFolders ?? initial.studentFolders,
      studentNotes: existing.studentNotes ?? initial.studentNotes,
      studentExams: existing.studentExams ?? initial.studentExams,
      studentTimetable: existing.studentTimetable ?? initial.studentTimetable,
      studentHomework: existing.studentHomework ?? initial.studentHomework,
      studentGrades: existing.studentGrades ?? initial.studentGrades,
      studentSeeded: existing.studentSeeded ?? initial.studentSeeded,
      kidsProfiles: existing.kidsProfiles ?? initial.kidsProfiles,
      kidsItems: existing.kidsItems ?? initial.kidsItems,
      businessProfile: existing.businessProfile ?? initial.businessProfile,
      businessTransactions: existing.businessTransactions ?? initial.businessTransactions,
      pregnancyData: existing.pregnancyData ?? initial.pregnancyData,
      menuVisibility: existing.menuVisibility ?? initial.menuVisibility,
      contentPosts: existing.contentPosts ?? initial.contentPosts,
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
  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore network errors on signOut; local session is already cleared
    }
  }
}
