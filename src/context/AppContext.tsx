import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createEmptyPlannerSnapshot,
  createInitialPlannerSnapshot,
  DEFAULT_WIDGET_ORDER,
} from '../data/seedData';
import {
  getCurrentSessionUser,
  getUserPlannerSnapshot,
  hydrateSupabaseUser,
  loginDemoUser,
  loginGuestUser,
  loginWithEmail,
  logoutSession,
  requestEmailOtp,
  saveUserPlannerSnapshot,
  saveUserProfile,
  signInWithOAuthProvider,
  signUpWithEmail,
  verifyEmailOtp,
  type OAuthProviderId,
} from '../services/authService';
import { getSyncThemeCache, setSyncThemeCache } from '../services/storage';
import {
  enqueueChange,
  getSyncQueue,
  resolvePlannerConflict,
  runSyncCycle,
  type SyncState,
} from '../services/syncManager';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import { getCountryByName, getLocaleForLanguage } from '../data/countries';
import { translate, type TranslationKey } from '../i18n/translations';
import type {
  AppLanguage,
  CardDensity,
  DashboardWidgetId,
  FontPairingId,
  FontSize,
  NavSection,
  PlannerSnapshot,
  PriorityLevel,
  SyncStatus,
  ThemeId,
  UserProfile,
} from '../types';

import type { DaybookBackupPayload } from '../services/exportService';

interface AppContextValue {
  user: UserProfile | null;
  isDemoMode: boolean;
  authError: string | null;
  clearAuthError: () => void;
  enterDemoMode: () => void;
  resetDemoMode: () => void;
  exitDemoMode: () => void;
  language: AppLanguage;
  locale: string;
  t: (key: TranslationKey) => string;
  isLoading: boolean;
  planner: PlannerSnapshot;
  syncStatus: SyncStatus;
  syncState: SyncState;
  syncNow: () => Promise<void>;
  resolveConflict: (resolution: 'keep_local' | 'use_cloud') => Promise<void>;
  restoreBackup: (backup: DaybookBackupPayload) => Promise<void>;
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, displayName?: string) => Promise<void>;
  loginDemo: () => Promise<void>;
  loginGuest: () => Promise<void>;
  loginWithOAuth: (provider: OAuthProviderId) => Promise<void>;
  requestOtp: (email: string) => Promise<{ devCode?: string }>;
  verifyOtp: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (partial: Partial<UserProfile>) => Promise<void>;
  setTheme: (theme: ThemeId) => Promise<void>;
  setFontPairing: (pairing: FontPairingId) => Promise<void>;
  setFontSize: (size: FontSize) => Promise<void>;
  setCardDensity: (density: CardDensity) => Promise<void>;
  setShowDoodles: (show: boolean) => Promise<void>;
  togglePriority: (id: string) => void;
  addPriority: (title: string, priority?: PriorityLevel) => void;
  toggleScheduleBlock: (id: string) => void;
  toggleHabitToday: (id: string) => void;
  toggleReminder: (id: string) => void;
  toggleGrocery: (id: string) => void;
  setWidgetOrder: (order: DashboardWidgetId[]) => Promise<void>;
  toggleWidgetVisibility: (id: DashboardWidgetId) => Promise<void>;
  resetDashboardLayout: () => Promise<void>;
  updatePlanner: (updater: (prev: PlannerSnapshot) => PlannerSnapshot) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function applyDocumentAppearance(profile: UserProfile | null) {
  const root = document.documentElement;
  const theme = profile?.theme ?? (getSyncThemeCache() as ThemeId | null) ?? 'pastel-kawaii';
  const fontPairing = profile?.fontPairing ?? 'caveat-nunito';
  const fontSize = profile?.fontSize ?? 'medium';

  root.setAttribute('data-theme', theme);
  root.setAttribute('data-font-pairing', fontPairing);
  root.setAttribute('data-font-size', fontSize);
  setSyncThemeCache(theme);
}

const DEMO_SESSION_KEYS = {
  active: 'daybook:demo:active',
  profile: 'daybook:demo:profile',
  planner: 'daybook:demo:planner',
  growth: 'daybook:demo:growth',
};

function createDemoUserProfile(): UserProfile {
  const now = new Date().toISOString();
  return {
    id: 'demo-interactive-user',
    email: 'demo@mylittledaybook.app',
    displayName: 'Hana',
    avatar: 'rabbit',
    country: 'Indonesia',
    region: 'DKI Jakarta',
    city: 'Jakarta',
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
    onboardingCompleted: true,
    dashboardPreferences: {
      widgetOrder: [...DEFAULT_WIDGET_ORDER],
      hiddenWidgets: [],
    },
    createdAt: now,
    updatedAt: now,
  };
}

function readDemoSession(): { profile: UserProfile; planner: PlannerSnapshot } {
  try {
    const rawProfile = sessionStorage.getItem(DEMO_SESSION_KEYS.profile);
    const rawPlanner = sessionStorage.getItem(DEMO_SESSION_KEYS.planner);
    const profile = rawProfile ? (JSON.parse(rawProfile) as UserProfile) : createDemoUserProfile();
    const planner = rawPlanner
      ? (JSON.parse(rawPlanner) as PlannerSnapshot)
      : createInitialPlannerSnapshot();
    return { profile, planner };
  } catch {
    return { profile: createDemoUserProfile(), planner: createInitialPlannerSnapshot() };
  }
}

function writeDemoProfile(profile: UserProfile) {
  try {
    sessionStorage.setItem(DEMO_SESSION_KEYS.profile, JSON.stringify(profile));
  } catch {
    // Ignore sessionStorage quota errors in demo mode
  }
}

function writeDemoPlanner(planner: PlannerSnapshot) {
  try {
    sessionStorage.setItem(DEMO_SESSION_KEYS.planner, JSON.stringify(planner));
  } catch {
    // Ignore sessionStorage quota errors in demo mode
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const clearAuthError = useCallback(() => setAuthError(null), []);
  const [isLoading, setIsLoading] = useState(true);
  const [planner, setPlanner] = useState<PlannerSnapshot>(createEmptyPlannerSnapshot);
  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    if (typeof window === 'undefined') return 'dashboard';
    const param = new URLSearchParams(window.location.search).get('section');
    return (param as NavSection) || 'dashboard';
  });
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    typeof navigator !== 'undefined' && navigator.onLine ? 'synced' : 'offline',
  );
  const [syncState, setSyncState] = useState<SyncState>({
    status: typeof navigator !== 'undefined' && navigator.onLine ? 'synced' : 'offline',
    pendingCount: 0,
    lastSyncedAt: null,
    lastError: null,
    cloudEnabled: isSupabaseConfigured(),
    conflict: null,
  });

  const syncNow = useCallback(async () => {
    if (!user || isDemoMode) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const q = await getSyncQueue(user.id);
      setSyncStatus('offline');
      setSyncState((prev) => ({
        ...prev,
        status: 'offline',
        pendingCount: q.length,
      }));
      return;
    }
    setSyncStatus('syncing');
    setSyncState((prev) => ({ ...prev, status: 'syncing' }));
    const next = await runSyncCycle(user.id);
    setSyncStatus(next.status);
    setSyncState(next);
  }, [user, isDemoMode]);

  const resolveConflict = useCallback(
    async (resolution: 'keep_local' | 'use_cloud') => {
      if (!user || isDemoMode) return;
      const next = await resolvePlannerConflict(
        user.id,
        resolution,
        syncState.conflict?.remoteSnapshot,
      );
      setSyncStatus(next.status);
      setSyncState(next);
      if (resolution === 'use_cloud') {
        const snapshot = await getUserPlannerSnapshot(user.id);
        setPlanner(snapshot);
      }
    },
    [user, isDemoMode, syncState.conflict],
  );

  // Hydrate session on mount (prioritize OAuth callback before Demo Mode)
  useEffect(() => {
    applyDocumentAppearance(null);
    let mounted = true;

    const cleanOAuthParamsFromUrl = () => {
      if (typeof window === 'undefined') return;
      const url = new URL(window.location.href);
      let changed = false;
      for (const key of ['code', 'state', 'error', 'error_code', 'error_description']) {
        if (url.searchParams.has(key)) {
          url.searchParams.delete(key);
          changed = true;
        }
      }
      if (
        url.hash &&
        (url.hash.includes('access_token=') ||
          url.hash.includes('refresh_token=') ||
          url.hash.includes('error='))
      ) {
        url.hash = '';
        changed = true;
      }
      if (changed) {
        window.history.replaceState({}, '', url.toString());
      }
    };

    (async () => {
      try {
        const searchParams =
          typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
        const hashParams =
          typeof window !== 'undefined' && window.location.hash.startsWith('#')
            ? new URLSearchParams(window.location.hash.slice(1))
            : null;

        const oauthError =
          searchParams?.get('error_description') ||
          searchParams?.get('error') ||
          hashParams?.get('error_description') ||
          hashParams?.get('error');

        if (oauthError) {
          if (mounted) {
            setAuthError(`Login Google gagal: ${oauthError}`);
          }
          cleanOAuthParamsFromUrl();
          return;
        }

        const hasOAuthCallback = Boolean(
          searchParams?.has('code') ||
            hashParams?.has('access_token') ||
            hashParams?.has('refresh_token'),
        );

        if (hasOAuthCallback && isSupabaseConfigured() && supabase) {
          // Ensure stale demo session never shadows real OAuth callback
          try {
            sessionStorage.removeItem(DEMO_SESSION_KEYS.active);
            sessionStorage.removeItem(DEMO_SESSION_KEYS.profile);
            sessionStorage.removeItem(DEMO_SESSION_KEYS.planner);
            sessionStorage.removeItem(DEMO_SESSION_KEYS.growth);
          } catch {
            // Ignore
          }

          let { data, error } = await supabase.auth.getSession();
          if (!data.session && searchParams?.has('code')) {
            // Give Supabase initialize() a moment or explicitly exchange code if still pending
            await new Promise((resolve) => setTimeout(resolve, 600));
            const retry = await supabase.auth.getSession();
            data = retry.data;
            error = retry.error ?? error;
          }

          if (error) {
            if (mounted) {
              setAuthError(`Login Google gagal: ${error.message}`);
            }
            cleanOAuthParamsFromUrl();
            return;
          }

          if (data.session?.user) {
            const profile = await hydrateSupabaseUser(data.session.user);
            if (!mounted) return;
            setIsDemoMode(false);
            setUser(profile);
            applyDocumentAppearance(profile);
            const snapshot = await getUserPlannerSnapshot(profile.id);
            if (mounted) setPlanner(snapshot);
            cleanOAuthParamsFromUrl();
            const nextSync = await runSyncCycle(profile.id);
            if (mounted) {
              setSyncStatus(nextSync.status);
              setSyncState(nextSync);
            }
            return;
          }

          // Wait briefly for onAuthStateChange SIGNED_IN if session wasn't ready yet
          await new Promise((resolve) => setTimeout(resolve, 1200));
          const finalCheck = await supabase.auth.getSession();
          if (finalCheck.data.session?.user) {
            const profile = await hydrateSupabaseUser(finalCheck.data.session.user);
            if (!mounted) return;
            setIsDemoMode(false);
            setUser(profile);
            applyDocumentAppearance(profile);
            const snapshot = await getUserPlannerSnapshot(profile.id);
            if (mounted) setPlanner(snapshot);
            cleanOAuthParamsFromUrl();
            return;
          }

          if (mounted) {
            setAuthError(
              'Login Google belum dapat memverifikasi sesi. Pastikan URL situs ini terdaftar di Supabase Redirect URLs, lalu coba lagi.',
            );
          }
          cleanOAuthParamsFromUrl();
          return;
        }

        const urlDemo = searchParams?.get('demo') === 'true';
        const sessionDemo =
          typeof window !== 'undefined' &&
          sessionStorage.getItem(DEMO_SESSION_KEYS.active) === 'true';

        if (urlDemo || sessionDemo) {
          const { profile: demoProfile, planner: demoPlanner } = readDemoSession();
          sessionStorage.setItem(DEMO_SESSION_KEYS.active, 'true');
          writeDemoProfile(demoProfile);
          writeDemoPlanner(demoPlanner);
          if (!mounted) return;
          setIsDemoMode(true);
          setUser(demoProfile);
          setPlanner(demoPlanner);
          applyDocumentAppearance(demoProfile);
          return;
        }

        const sessionUser = await getCurrentSessionUser();
        if (!mounted) return;
        if (sessionUser) {
          setUser(sessionUser);
          applyDocumentAppearance(sessionUser);
          const snapshot = await getUserPlannerSnapshot(sessionUser.id);
          if (mounted) setPlanner(snapshot);
          const nextSync = await runSyncCycle(sessionUser.id);
          if (mounted) {
            setSyncStatus(nextSync.status);
            setSyncState(nextSync);
          }
        }
      } catch (err) {
        if (mounted) {
          setAuthError(
            err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses sesi login.',
          );
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Listen for Supabase OAuth / OTP auth state changes and sync immediately
  useEffect(() => {
    if (!isSupabaseConfigured() || !supabase) return;
    const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        if (
          event === 'TOKEN_REFRESHED' &&
          typeof window !== 'undefined' &&
          sessionStorage.getItem(DEMO_SESSION_KEYS.active) === 'true'
        ) {
          return;
        }
        try {
          sessionStorage.removeItem(DEMO_SESSION_KEYS.active);
        } catch {
          // Ignore
        }
        setIsDemoMode(false);
        setAuthError(null);
        const profile = await hydrateSupabaseUser(session.user);
        setUser(profile);
        applyDocumentAppearance(profile);
        const snapshot = await getUserPlannerSnapshot(profile.id);
        setPlanner(snapshot);
        setIsLoading(false);
        const nextSync = await runSyncCycle(profile.id);
        setSyncStatus(nextSync.status);
        setSyncState(nextSync);
      } else if (event === 'SIGNED_OUT') {
        if (
          typeof window !== 'undefined' &&
          sessionStorage.getItem(DEMO_SESSION_KEYS.active) === 'true'
        ) {
          return;
        }
        setUser(null);
      }
    });
    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Online/offline connectivity listener with automatic sync on reconnect
  useEffect(() => {
    const handleOnline = () => {
      if (user) {
        void syncNow();
      } else {
        setSyncStatus('synced');
        setSyncState((prev) => ({ ...prev, status: 'synced' }));
      }
    };
    const handleOffline = () => {
      setSyncStatus('offline');
      setSyncState((prev) => ({ ...prev, status: 'offline' }));
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [user, syncNow]);

  const queueAndSync = useCallback(
    async (userId: string, entity: 'profile' | 'planner') => {
      const q = await enqueueChange(userId, entity);
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSyncStatus('offline');
        setSyncState((prev) => ({ ...prev, status: 'offline', pendingCount: q.length }));
        return;
      }
      const next = await runSyncCycle(userId);
      setSyncStatus(next.status);
      setSyncState(next);
    },
    [],
  );

  const persistPlanner = useCallback(
    (next: PlannerSnapshot) => {
      setPlanner(next);
      if (isDemoMode) {
        writeDemoPlanner(next);
        return;
      }
      if (user) {
        void saveUserPlannerSnapshot(user.id, next).then(() => queueAndSync(user.id, 'planner'));
      }
    },
    [user, isDemoMode, queueAndSync],
  );

  const updatePlanner = useCallback(
    (updater: (prev: PlannerSnapshot) => PlannerSnapshot) => {
      setPlanner((prev) => {
        const next = updater(prev);
        if (isDemoMode) {
          writeDemoPlanner(next);
          return next;
        }
        if (user) {
          void saveUserPlannerSnapshot(user.id, next).then(() =>
            queueAndSync(user.id, 'planner'),
          );
        }
        return next;
      });
    },
    [user, isDemoMode, queueAndSync],
  );

  const login = useCallback(async (email: string, password: string) => {
    const { user: loggedIn } = await loginWithEmail(email, password);
    setUser(loggedIn);
    applyDocumentAppearance(loggedIn);
    const snapshot = await getUserPlannerSnapshot(loggedIn.id);
    setPlanner(snapshot);
    setActiveSection('dashboard');
  }, []);

  const signup = useCallback(async (email: string, password: string, displayName?: string) => {
    const { user: created } = await signUpWithEmail(email, password, displayName);
    setUser(created);
    applyDocumentAppearance(created);
    const snapshot = await getUserPlannerSnapshot(created.id);
    setPlanner(snapshot);
    setActiveSection('dashboard');
  }, []);

  const loginDemo = useCallback(async () => {
    const { user: demoUser } = await loginDemoUser();
    setUser(demoUser);
    applyDocumentAppearance(demoUser);
    const snapshot = await getUserPlannerSnapshot(demoUser.id);
    setPlanner(snapshot);
    setActiveSection('dashboard');
  }, []);

  const loginGuest = useCallback(async () => {
    const { user: guestUser } = await loginGuestUser();
    setUser(guestUser);
    applyDocumentAppearance(guestUser);
    const snapshot = await getUserPlannerSnapshot(guestUser.id);
    setPlanner(snapshot);
    setActiveSection('dashboard');
  }, []);

  const loginWithOAuth = useCallback(async (provider: OAuthProviderId) => {
    await signInWithOAuthProvider(provider);
  }, []);

  const requestOtp = useCallback(async (email: string) => {
    return await requestEmailOtp(email);
  }, []);

  const verifyOtp = useCallback(async (email: string, code: string) => {
    const { user: verified } = await verifyEmailOtp(email, code);
    setUser(verified);
    applyDocumentAppearance(verified);
    const snapshot = await getUserPlannerSnapshot(verified.id);
    setPlanner(snapshot);
    setActiveSection('dashboard');
    const nextSync = await runSyncCycle(verified.id);
    setSyncStatus(nextSync.status);
    setSyncState(nextSync);
  }, []);

  const enterDemoMode = useCallback(() => {
    const demoProfile = createDemoUserProfile();
    const demoPlanner = createInitialPlannerSnapshot();
    try {
      sessionStorage.setItem(DEMO_SESSION_KEYS.active, 'true');
      sessionStorage.removeItem(DEMO_SESSION_KEYS.growth);
    } catch {
      // Ignore sessionStorage errors
    }
    writeDemoProfile(demoProfile);
    writeDemoPlanner(demoPlanner);
    setIsDemoMode(true);
    setUser(demoProfile);
    setPlanner(demoPlanner);
    applyDocumentAppearance(demoProfile);
    setActiveSection('dashboard');
  }, []);

  const resetDemoMode = useCallback(() => {
    const freshProfile = createDemoUserProfile();
    const freshPlanner = createInitialPlannerSnapshot();
    try {
      sessionStorage.removeItem(DEMO_SESSION_KEYS.growth);
    } catch {
      // Ignore
    }
    writeDemoProfile(freshProfile);
    writeDemoPlanner(freshPlanner);
    setUser(freshProfile);
    setPlanner(freshPlanner);
    applyDocumentAppearance(freshProfile);
    window.dispatchEvent(new CustomEvent('daybook:demo-reset'));
  }, []);

  const exitDemoMode = useCallback(() => {
    try {
      sessionStorage.removeItem(DEMO_SESSION_KEYS.active);
      sessionStorage.removeItem(DEMO_SESSION_KEYS.profile);
      sessionStorage.removeItem(DEMO_SESSION_KEYS.planner);
      sessionStorage.removeItem(DEMO_SESSION_KEYS.growth);
    } catch {
      // Ignore
    }
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.has('demo')) {
        url.searchParams.delete('demo');
        window.history.replaceState({}, '', url.toString());
      }
    }
    setIsDemoMode(false);
    setUser(null);
    setPlanner(createEmptyPlannerSnapshot());
    setActiveSection('dashboard');
    applyDocumentAppearance(null);
  }, []);

  const logout = useCallback(async () => {
    if (isDemoMode) {
      exitDemoMode();
      return;
    }
    await logoutSession();
    setUser(null);
    setActiveSection('dashboard');
  }, [isDemoMode, exitDemoMode]);

  const updateProfile = useCallback(
    async (partial: Partial<UserProfile>) => {
      if (!user) return;
      const merged: UserProfile = { ...user, ...partial };
      setUser(merged);
      applyDocumentAppearance(merged);
      if (isDemoMode) {
        writeDemoProfile(merged);
        return;
      }
      await saveUserProfile(merged);
      await queueAndSync(user.id, 'profile');
    },
    [user, isDemoMode, queueAndSync],
  );

  const restoreBackup = useCallback(
    async (backup: DaybookBackupPayload) => {
      if (!user) return;
      const restoredProfile: UserProfile = {
        ...backup.profile,
        id: user.id,
        email: user.email,
        onboardingCompleted: true,
        updatedAt: new Date().toISOString(),
      };
      setUser(restoredProfile);
      applyDocumentAppearance(restoredProfile);
      await saveUserProfile(restoredProfile);
      await saveUserPlannerSnapshot(user.id, backup.planner);
      setPlanner(backup.planner);
      await queueAndSync(user.id, 'profile');
      await queueAndSync(user.id, 'planner');
    },
    [user, queueAndSync],
  );

  const setTheme = useCallback(
    async (theme: ThemeId) => {
      await updateProfile({ theme });
    },
    [updateProfile],
  );

  const setFontPairing = useCallback(
    async (fontPairing: FontPairingId) => {
      await updateProfile({ fontPairing });
    },
    [updateProfile],
  );

  const setFontSize = useCallback(
    async (fontSize: FontSize) => {
      await updateProfile({ fontSize });
    },
    [updateProfile],
  );

  const setCardDensity = useCallback(
    async (cardDensity: CardDensity) => {
      await updateProfile({ cardDensity });
    },
    [updateProfile],
  );

  const setShowDoodles = useCallback(
    async (showDoodles: boolean) => {
      await updateProfile({ showDoodles });
    },
    [updateProfile],
  );

  const togglePriority = useCallback(
    (id: string) => {
      persistPlanner({
        ...planner,
        priorities: planner.priorities.map((p) =>
          p.id === id ? { ...p, completed: !p.completed } : p,
        ),
      });
    },
    [planner, persistPlanner],
  );

  const addPriority = useCallback(
    (title: string, priority: PriorityLevel = 'medium') => {
      const trimmed = title.trim();
      if (!trimmed) return;
      persistPlanner({
        ...planner,
        priorities: [
          {
            id: `pri-${Date.now()}`,
            title: trimmed,
            priority,
            completed: false,
            category: 'Personal',
          },
          ...planner.priorities,
        ],
      });
    },
    [planner, persistPlanner],
  );

  const toggleScheduleBlock = useCallback(
    (id: string) => {
      persistPlanner({
        ...planner,
        schedule: planner.schedule.map((s) =>
          s.id === id ? { ...s, completed: !s.completed } : s,
        ),
      });
    },
    [planner, persistPlanner],
  );

  const toggleHabitToday = useCallback(
    (id: string) => {
      persistPlanner({
        ...planner,
        habits: planner.habits.map((h) => {
          if (h.id !== id) return h;
          const nextCompleted = !h.completedToday;
          return {
            ...h,
            completedToday: nextCompleted,
            streak: nextCompleted ? h.streak + 1 : Math.max(0, h.streak - 1),
          };
        }),
      });
    },
    [planner, persistPlanner],
  );

  const toggleReminder = useCallback(
    (id: string) => {
      persistPlanner({
        ...planner,
        reminders: planner.reminders.map((r) =>
          r.id === id ? { ...r, completed: !r.completed } : r,
        ),
      });
    },
    [planner, persistPlanner],
  );

  const toggleGrocery = useCallback(
    (id: string) => {
      persistPlanner({
        ...planner,
        groceries: planner.groceries.map((g) =>
          g.id === id ? { ...g, purchased: !g.purchased } : g,
        ),
      });
    },
    [planner, persistPlanner],
  );

  const setWidgetOrder = useCallback(
    async (widgetOrder: DashboardWidgetId[]) => {
      if (!user) return;
      await updateProfile({
        dashboardPreferences: {
          ...user.dashboardPreferences,
          widgetOrder,
        },
      });
    },
    [user, updateProfile],
  );

  const toggleWidgetVisibility = useCallback(
    async (id: DashboardWidgetId) => {
      if (!user) return;
      const hidden = user.dashboardPreferences.hiddenWidgets;
      const nextHidden = hidden.includes(id)
        ? hidden.filter((item) => item !== id)
        : [...hidden, id];
      await updateProfile({
        dashboardPreferences: {
          ...user.dashboardPreferences,
          hiddenWidgets: nextHidden,
        },
      });
    },
    [user, updateProfile],
  );

  const resetDashboardLayout = useCallback(async () => {
    if (!user) return;
    await updateProfile({
      dashboardPreferences: {
        widgetOrder: [...DEFAULT_WIDGET_ORDER],
        hiddenWidgets: [],
      },
    });
  }, [user, updateProfile]);

  const activeLanguage: AppLanguage =
    user?.language ?? getCountryByName(user?.country ?? '')?.defaultLanguage ?? 'en';
  const activeLocale = getLocaleForLanguage(activeLanguage);
  const t = useCallback((key: TranslationKey) => translate(activeLanguage, key), [activeLanguage]);

  return (
    <AppContext.Provider
      value={{
        user,
        isDemoMode,
        authError,
        clearAuthError,
        enterDemoMode,
        resetDemoMode,
        exitDemoMode,
        language: activeLanguage,
        locale: activeLocale,
        t,
        isLoading,
        planner,
        syncStatus,
        syncState,
        syncNow,
        resolveConflict,
        restoreBackup,
        activeSection,
        setActiveSection,
        login,
        signup,
        loginDemo,
        loginGuest,
        loginWithOAuth,
        requestOtp,
        verifyOtp,
        logout,
        updateProfile,
        setTheme,
        setFontPairing,
        setFontSize,
        setCardDensity,
        setShowDoodles,
        togglePriority,
        addPriority,
        toggleScheduleBlock,
        toggleHabitToday,
        toggleReminder,
        toggleGrocery,
        setWidgetOrder,
        toggleWidgetVisibility,
        resetDashboardLayout,
        updatePlanner,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
