import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useApp } from './AppContext';
import {
  createInitialGrowthGardenState,
  GARDEN_LEVELS,
  getLevelForPoints,
  PLANT_SPECIES,
  progressToStage,
} from '../data/growthCatalog';
import { dbGet, dbSet } from '../services/storage';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import type {
  DecorationId,
  GardenAchievement,
  GrowthGardenState,
  PlantedItem,
  PlantSpeciesId,
} from '../types/growth';
import { calculateHabitStreak, toLocalDateKey } from '../utils/dateUtils';

export interface GrowthToast {
  id: string;
  message: string;
  points?: number;
  kind: 'points' | 'bloom' | 'level' | 'welcome';
}

interface GrowthContextValue {
  garden: GrowthGardenState;
  isLoaded: boolean;
  restPausedDays: number;
  toasts: GrowthToast[];
  dismissToast: (id: string) => void;
  bloomCelebration: { plantName: string; speciesId: PlantSpeciesId } | null;
  clearBloomCelebration: () => void;
  levelUpCelebration: { level: number; name: string; rewardText: string } | null;
  clearLevelUpCelebration: () => void;
  plantSeed: (speciesId: PlantSpeciesId, linkedGoalId?: string, customName?: string) => void;
  removePlant: (plantId: string) => void;
  nurturePlant: (plantId: string, addProgress?: number) => void;
  placeDecoration: (slotIndex: number, decorationId: DecorationId) => void;
  removeDecoration: (slotIndex: number) => void;
  updateGardenSettings: (partial: Partial<Pick<GrowthGardenState, 'gardenName' | 'theme' | 'showButterflies' | 'animationsEnabled'>>) => void;
  exportGardenBackup: () => string;
  importGardenBackup: (jsonText: string) => { ok: boolean; error?: string };
}

const GrowthContext = createContext<GrowthContextValue | null>(null);

function getWeekKey(dateKey: string): string {
  const dt = new Date(dateKey + 'T12:00:00');
  const firstJan = new Date(dt.getFullYear(), 0, 1);
  const days = Math.floor((dt.getTime() - firstJan.getTime()) / 86400000);
  const week = Math.ceil((days + firstJan.getDay() + 1) / 7);
  return `${dt.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

export const GrowthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isDemoMode, planner } = useApp();
  const todayKey = toLocalDateKey(new Date());

  const [garden, setGarden] = useState<GrowthGardenState>(() =>
    createInitialGrowthGardenState(todayKey),
  );
  const [isLoaded, setIsLoaded] = useState(false);
  const [restPausedDays, setRestPausedDays] = useState(0);
  const [toasts, setToasts] = useState<GrowthToast[]>([]);
  const [bloomCelebration, setBloomCelebration] = useState<{
    plantName: string;
    speciesId: PlantSpeciesId;
  } | null>(null);
  const [levelUpCelebration, setLevelUpCelebration] = useState<{
    level: number;
    name: string;
    rewardText: string;
  } | null>(null);

  const loadedUserIdRef = useRef<string | null>(null);

  const pushToast = useCallback((toast: Omit<GrowthToast, 'id'>) => {
    const id = `gt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load persisted garden for active user (or sessionStorage in Demo Mode)
  useEffect(() => {
    if (!user) {
      loadedUserIdRef.current = null;
      setIsLoaded(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      const base = createInitialGrowthGardenState(todayKey);
      if (isDemoMode) {
        let demoSaved: GrowthGardenState | null = null;
        try {
          const raw = sessionStorage.getItem('daybook:demo:growth');
          if (raw) demoSaved = JSON.parse(raw) as GrowthGardenState;
        } catch {
          // Ignore
        }
        const nextDemo: GrowthGardenState = demoSaved
          ? { ...base, ...demoSaved }
          : { ...base, lastVisitDate: todayKey };
        if (cancelled) return;
        setGarden(nextDemo);
        try {
          sessionStorage.setItem('daybook:demo:growth', JSON.stringify(nextDemo));
        } catch {
          // Ignore
        }
        loadedUserIdRef.current = user.id;
        setIsLoaded(true);
        return;
      }

      let saved = await dbGet<GrowthGardenState>(`user:${user.id}:growthGarden`);
      if (
        !saved &&
        isSupabaseConfigured() &&
        supabase &&
        (typeof navigator === 'undefined' || navigator.onLine)
      ) {
        try {
          const { data } = await supabase
            .from('growth_gardens')
            .select('garden_data')
            .eq('user_id', user.id)
            .maybeSingle();
          if (data?.garden_data) {
            saved = data.garden_data as GrowthGardenState;
          }
        } catch {
          // Ignore transient network errors
        }
      }
      if (cancelled) return;
      const next: GrowthGardenState = saved ? { ...base, ...saved } : base;

      if (saved && saved.lastVisitDate && saved.lastVisitDate !== todayKey) {
        const prevDate = new Date(saved.lastVisitDate + 'T12:00:00');
        const currDate = new Date(todayKey + 'T12:00:00');
        const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / 86400000);
        if (diffDays >= 2) {
          setRestPausedDays(diffDays);
          pushToast({
            kind: 'welcome',
            message:
              user?.language === 'id'
                ? 'Istirahat itu juga bagian dari tumbuh. Tamanmu senang menyambutmu kembali!'
                : 'Rest is also part of growing. Your garden is happy to see you!',
          });
        }
      }

      const withVisit = { ...next, lastVisitDate: todayKey };
      setGarden(withVisit);
      await dbSet(`user:${user.id}:growthGarden`, withVisit);
      loadedUserIdRef.current = user.id;
      setIsLoaded(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.id, isDemoMode, todayKey, pushToast]);

  // Listen for Demo Mode reset
  useEffect(() => {
    if (!isDemoMode) return;
    const onReset = () => {
      const fresh = createInitialGrowthGardenState(todayKey);
      setGarden(fresh);
      try {
        sessionStorage.setItem('daybook:demo:growth', JSON.stringify(fresh));
      } catch {
        // Ignore
      }
    };
    window.addEventListener('daybook:demo-reset', onReset);
    return () => window.removeEventListener('daybook:demo-reset', onReset);
  }, [isDemoMode, todayKey]);

  // Persist helper
  const commitGarden = useCallback(
    (updater: (prev: GrowthGardenState) => GrowthGardenState) => {
      setGarden((prev) => {
        const next = updater(prev);
        if (user && loadedUserIdRef.current === user.id) {
          if (isDemoMode) {
            try {
              sessionStorage.setItem('daybook:demo:growth', JSON.stringify(next));
            } catch {
              // Ignore
            }
          } else {
            void dbSet(`user:${user.id}:growthGarden`, next);
            if (
              isSupabaseConfigured() &&
              supabase &&
              (typeof navigator === 'undefined' || navigator.onLine)
            ) {
              void supabase.from('growth_gardens').upsert({
                user_id: user.id,
                garden_data: next,
                updated_at: new Date().toISOString(),
              });
            }
          }
        }
        return next;
      });
    },
    [user, isDemoMode],
  );

  // Automatic integration with Daily Planner, Habits, Journal, and Goals
  useEffect(() => {
    if (!user || !isLoaded || loadedUserIdRef.current !== user.id) return;

    commitGarden((prev) => {
      const awardedSet = new Set(prev.awardedActivityIds);
      let addedPoints = 0;
      const newAchievements: GardenAchievement[] = [];
      const unlockedSpecies = new Set(prev.unlockedSpecies);
      const unlockedDecorations = new Set(prev.unlockedDecorations);
      const unlockedThemes = new Set(prev.unlockedThemes);

      // 1. Completed daily tasks (+5 GP each, one-time)
      for (const task of planner.dailyTasks ?? []) {
        if (task.completed) {
          const actId = `task:${task.id}`;
          if (!awardedSet.has(actId)) {
            awardedSet.add(actId);
            addedPoints += 5;
          }
        }
      }

      // 1b. Completed Focus Timer sessions (+5 GP each)
      const focusCount = planner.focusSessionsCompleted ?? 0;
      for (let i = 1; i <= focusCount; i++) {
        const actId = `focus:${i}`;
        if (!awardedSet.has(actId)) {
          awardedSet.add(actId);
          addedPoints += 5;
        }
      }

      // 2. Completed habits today (+10 GP per habit per day)
      let maxStreak = 0;
      for (const habit of planner.habitItems ?? []) {
        const streak = calculateHabitStreak(habit.completedDates, todayKey);
        if (streak > maxStreak) maxStreak = streak;
        if (habit.completedDates.includes(todayKey)) {
          const actId = `habit:${habit.id}:${todayKey}`;
          if (!awardedSet.has(actId)) {
            awardedSet.add(actId);
            addedPoints += 10;
          }
        }
      }

      // 3. Daily journal entries (+10 GP per day written)
      let journalCount = 0;
      for (const [dateKey, entry] of Object.entries(planner.dailyJournals ?? {})) {
        const hasText = Boolean(
          entry.notes?.trim() ||
            entry.highlights?.trim() ||
            entry.gratitude?.trim() ||
            entry.reflection?.trim(),
        );
        if (hasText) {
          journalCount += 1;
          const actId = `journal:${dateKey}`;
          if (!awardedSet.has(actId)) {
            awardedSet.add(actId);
            addedPoints += 10;
          }
        }
      }

      // 4. Completed goals (+25 / +50 / +100 GP)
      const goalItems = planner.goalItems ?? [];
      let completedGoals = 0;
      for (const goal of goalItems) {
        if (goal.status === 'completed' || goal.progress >= 100) {
          completedGoals += 1;
          const actId = `goal:${goal.id}`;
          if (!awardedSet.has(actId)) {
            awardedSet.add(actId);
            addedPoints += goal.term === 'long' ? 100 : goal.term === 'medium' ? 50 : 25;
          }
        }
      }

      // 5. Sync linked plants with goal progress
      const newlyBloomedRef: { item: PlantedItem | null } = { item: null };
      let totalBloomedCount = prev.totalBloomedCount;
      const updatedPlants = prev.plants.map((plant) => {
        if (!plant.linkedGoalId) return plant;
        const goal = goalItems.find((g) => g.id === plant.linkedGoalId);
        if (!goal) return plant;
        const nextProgress = goal.status === 'completed' ? 100 : Math.max(0, Math.min(100, goal.progress));
        const nextStage = progressToStage(nextProgress);
        if (nextStage === 5 && plant.stage < 5) {
          totalBloomedCount += 1;
          const updated: PlantedItem = {
            ...plant,
            linkedGoalTitle: goal.title,
            progress: 100,
            stage: 5,
            bloomingAt: new Date().toISOString(),
          };
          newlyBloomedRef.item = updated;
          return updated;
        }
        if (nextProgress !== plant.progress || goal.title !== plant.linkedGoalTitle) {
          return {
            ...plant,
            linkedGoalTitle: goal.title,
            progress: nextProgress,
            stage: nextStage,
          };
        }
        return plant;
      });

      // 6. Special plant & decoration unlocks
      if (maxStreak >= 7 && !unlockedSpecies.has('rainbow-daisy')) {
        unlockedSpecies.add('rainbow-daisy');
        newAchievements.push({
          id: `ach-rainbow-${Date.now()}`,
          title: '7-Day Consistency',
          description: 'Kept a gentle 7-day habit streak.',
          rewardLabel: 'Rainbow Daisy',
          unlockedAt: new Date().toISOString(),
          type: 'streak',
        });
      }
      if (maxStreak >= 30 && !unlockedSpecies.has('crystal-rose')) {
        unlockedSpecies.add('crystal-rose');
        newAchievements.push({
          id: `ach-crystal-${Date.now()}`,
          title: '30-Day Consistency',
          description: 'Maintained a 30-day habit streak.',
          rewardLabel: 'Crystal Rose',
          unlockedAt: new Date().toISOString(),
          type: 'streak',
        });
      }
      if (completedGoals >= 3 && !unlockedDecorations.has('garden-fountain')) {
        unlockedDecorations.add('garden-fountain');
        newAchievements.push({
          id: `ach-fountain-${Date.now()}`,
          title: 'Goal Blossom',
          description: 'Completed 3 personal goals.',
          rewardLabel: 'Garden Fountain',
          unlockedAt: new Date().toISOString(),
          type: 'goal',
        });
      }
      if (completedGoals >= 10 && !unlockedSpecies.has('golden-sunflower')) {
        unlockedSpecies.add('golden-sunflower');
        newAchievements.push({
          id: `ach-golden-${Date.now()}`,
          title: '10 Goals Achieved',
          description: 'Completed 10 goals in your planner.',
          rewardLabel: 'Golden Sunflower',
          unlockedAt: new Date().toISOString(),
          type: 'goal',
        });
      }
      if (journalCount >= 50 && !unlockedSpecies.has('moonflower')) {
        unlockedSpecies.add('moonflower');
        newAchievements.push({
          id: `ach-moon-${Date.now()}`,
          title: '50 Journal Entries',
          description: 'Wrote 50 daily journal reflections.',
          rewardLabel: 'Moonflower',
          unlockedAt: new Date().toISOString(),
          type: 'journal',
        });
      }
      if (totalBloomedCount >= 3 && !unlockedDecorations.has('picnic-table')) {
        unlockedDecorations.add('picnic-table');
        newAchievements.push({
          id: `ach-picnic-${Date.now()}`,
          title: 'Three Blooms',
          description: 'Grew 3 plants to full bloom.',
          rewardLabel: 'Picnic Table',
          unlockedAt: new Date().toISOString(),
          type: 'bloom',
        });
      }

      const nextPoints = prev.growthPoints + addedPoints;
      const nextLevelMeta = getLevelForPoints(nextPoints);

      if (nextLevelMeta.level > prev.level) {
        for (const lvl of GARDEN_LEVELS) {
          if (lvl.level <= nextLevelMeta.level && lvl.level > prev.level) {
            if (lvl.unlockDecoration) unlockedDecorations.add(lvl.unlockDecoration);
            if (lvl.unlockTheme) unlockedThemes.add(lvl.unlockTheme);
            if (lvl.level >= 5) unlockedDecorations.add('fairy-lights');
            newAchievements.push({
              id: `ach-lvl-${lvl.level}-${Date.now()}`,
              title: `Level ${lvl.level}: ${lvl.name}`,
              description: `Reached ${lvl.minPoints} Growth Points!`,
              rewardLabel: lvl.rewardText,
              unlockedAt: new Date().toISOString(),
              type: 'level',
            });
          }
        }
        setLevelUpCelebration({
          level: nextLevelMeta.level,
          name: nextLevelMeta.name,
          rewardText: nextLevelMeta.rewardText,
        });
      }

      if (newlyBloomedRef.item) {
        const b = newlyBloomedRef.item;
        const meta = PLANT_SPECIES.find((s) => s.id === b.speciesId);
        setBloomCelebration({
          plantName: b.customName || meta?.name || 'Flower',
          speciesId: b.speciesId,
        });
      }

      if (addedPoints > 0) {
        pushToast({
          kind: 'points',
          points: addedPoints,
          message: `+${addedPoints} Growth Points`,
        });
      }

      const changed =
        addedPoints > 0 ||
        newlyBloomedRef.item !== null ||
        newAchievements.length > 0 ||
        nextLevelMeta.level !== prev.level ||
        completedGoals !== prev.completedGoalsCount ||
        journalCount !== prev.journalEntriesCount ||
        updatedPlants.some((p, idx) => p !== prev.plants[idx]);

      if (!changed) return prev;

      const weekKey = getWeekKey(todayKey);
      const monthKey = todayKey.slice(0, 7);

      return {
        ...prev,
        growthPoints: nextPoints,
        level: nextLevelMeta.level,
        plants: updatedPlants,
        awardedActivityIds: Array.from(awardedSet),
        unlockedSpecies: Array.from(unlockedSpecies),
        unlockedDecorations: Array.from(unlockedDecorations),
        unlockedThemes: Array.from(unlockedThemes),
        achievements: [...newAchievements, ...prev.achievements],
        totalBloomedCount,
        completedGoalsCount: completedGoals,
        journalEntriesCount: journalCount,
        weeklyPoints:
          addedPoints > 0
            ? { ...prev.weeklyPoints, [weekKey]: (prev.weeklyPoints[weekKey] ?? 0) + addedPoints }
            : prev.weeklyPoints,
        monthlyPoints:
          addedPoints > 0
            ? { ...prev.monthlyPoints, [monthKey]: (prev.monthlyPoints[monthKey] ?? 0) + addedPoints }
            : prev.monthlyPoints,
      };
    });
  }, [
    user,
    isLoaded,
    planner.dailyTasks,
    planner.habitItems,
    planner.dailyJournals,
    planner.goalItems,
    todayKey,
    commitGarden,
    pushToast,
  ]);

  const plantSeed = useCallback(
    (speciesId: PlantSpeciesId, linkedGoalId?: string, customName?: string) => {
      const linkedGoal = linkedGoalId
        ? (planner.goalItems ?? []).find((g) => g.id === linkedGoalId)
        : undefined;
      const initialProgress = linkedGoal
        ? linkedGoal.status === 'completed'
          ? 100
          : Math.max(0, Math.min(100, linkedGoal.progress))
        : 0;
      const stage = progressToStage(initialProgress);

      commitGarden((prev) => {
        const usedPlots = new Set(prev.plants.map((p) => p.plotIndex));
        let plotIndex = 0;
        while (usedPlots.has(plotIndex)) plotIndex += 1;

        const newPlant: PlantedItem = {
          id: `plt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          speciesId,
          customName: customName?.trim() || undefined,
          linkedGoalId: linkedGoal?.id,
          linkedGoalTitle: linkedGoal?.title,
          progress: initialProgress,
          stage,
          plantedAt: todayKey,
          bloomingAt: stage === 5 ? new Date().toISOString() : undefined,
          plotIndex,
        };

        return {
          ...prev,
          plants: [...prev.plants, newPlant],
          totalBloomedCount: stage === 5 ? prev.totalBloomedCount + 1 : prev.totalBloomedCount,
        };
      });
    },
    [planner.goalItems, commitGarden, todayKey],
  );

  const removePlant = useCallback(
    (plantId: string) => {
      commitGarden((prev) => ({
        ...prev,
        plants: prev.plants.filter((p) => p.id !== plantId),
      }));
    },
    [commitGarden],
  );

  const nurturePlant = useCallback(
    (plantId: string, addProgress = 25) => {
      commitGarden((prev) => {
        const bloomedRef: { item: PlantedItem | null } = { item: null };
        let bloomCount = prev.totalBloomedCount;
        const plants = prev.plants.map((p) => {
          if (p.id !== plantId) return p;
          const nextProg = Math.min(100, p.progress + addProgress);
          const nextStage = progressToStage(nextProg);
          if (nextStage === 5 && p.stage < 5) {
            bloomCount += 1;
            const updated: PlantedItem = {
              ...p,
              progress: 100,
              stage: 5,
              bloomingAt: new Date().toISOString(),
            };
            bloomedRef.item = updated;
            return updated;
          }
          return { ...p, progress: nextProg, stage: nextStage };
        });

        if (bloomedRef.item) {
          const b = bloomedRef.item;
          const meta = PLANT_SPECIES.find((s) => s.id === b.speciesId);
          setBloomCelebration({
            plantName: b.customName || meta?.name || 'Flower',
            speciesId: b.speciesId,
          });
        }
        return { ...prev, plants, totalBloomedCount: bloomCount };
      });
    },
    [commitGarden],
  );

  const placeDecoration = useCallback(
    (slotIndex: number, decorationId: DecorationId) => {
      commitGarden((prev) => ({
        ...prev,
        placedDecorations: [
          ...prev.placedDecorations.filter((d) => d.slotIndex !== slotIndex),
          { slotIndex, decorationId },
        ],
      }));
    },
    [commitGarden],
  );

  const removeDecoration = useCallback(
    (slotIndex: number) => {
      commitGarden((prev) => ({
        ...prev,
        placedDecorations: prev.placedDecorations.filter((d) => d.slotIndex !== slotIndex),
      }));
    },
    [commitGarden],
  );

  const updateGardenSettings = useCallback(
    (
      partial: Partial<
        Pick<GrowthGardenState, 'gardenName' | 'theme' | 'showButterflies' | 'animationsEnabled'>
      >,
    ) => {
      commitGarden((prev) => ({ ...prev, ...partial }));
    },
    [commitGarden],
  );

  const exportGardenBackup = useCallback(() => {
    return JSON.stringify({ type: 'my-little-daybook-garden', version: 1, garden }, null, 2);
  }, [garden]);

  const importGardenBackup = useCallback(
    (jsonText: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonText);
        const data = parsed?.garden ?? parsed;
        if (!data || typeof data.gardenName !== 'string' || !Array.isArray(data.plants)) {
          return { ok: false, error: 'Invalid Growth Garden backup file.' };
        }
        const base = createInitialGrowthGardenState(todayKey);
        commitGarden(() => ({ ...base, ...data }));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON backup file.' };
      }
    },
    [commitGarden, todayKey],
  );

  return (
    <GrowthContext.Provider
      value={{
        garden,
        isLoaded,
        restPausedDays,
        toasts,
        dismissToast,
        bloomCelebration,
        clearBloomCelebration: () => setBloomCelebration(null),
        levelUpCelebration,
        clearLevelUpCelebration: () => setLevelUpCelebration(null),
        plantSeed,
        removePlant,
        nurturePlant,
        placeDecoration,
        removeDecoration,
        updateGardenSettings,
        exportGardenBackup,
        importGardenBackup,
      }}
    >
      {children}
    </GrowthContext.Provider>
  );
};

export function useGrowth(): GrowthContextValue {
  const ctx = useContext(GrowthContext);
  if (!ctx) {
    throw new Error('useGrowth must be used within a GrowthProvider');
  }
  return ctx;
}
