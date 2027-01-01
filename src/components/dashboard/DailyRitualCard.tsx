import React from 'react';
import { Check, Moon, Sparkles, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DailyRitualLog } from '../../types';
import { toLocalDateKey } from '../../utils/dateUtils';
import { StationeryCard } from '../ui/StationeryCard';

const EMPTY_RITUAL: DailyRitualLog = {
  morningWater: false,
  morningPriority: false,
  morningGratitude: false,
  morningNote: '',
  eveningDone: false,
  eveningTidy: false,
  eveningMoment: false,
  eveningNote: '',
  updatedAt: '',
};

export const DailyRitualCard: React.FC = () => {
  const { language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const todayKey = toLocalDateKey(new Date());

  const log: DailyRitualLog = planner.dailyRituals?.[todayKey] ?? EMPTY_RITUAL;

  const updateLog = (partial: Partial<DailyRitualLog>) => {
    updatePlanner((prev) => {
      const existing = prev.dailyRituals?.[todayKey] ?? EMPTY_RITUAL;
      return {
        ...prev,
        dailyRituals: {
          ...(prev.dailyRituals ?? {}),
          [todayKey]: {
            ...existing,
            ...partial,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const morningCount = [log.morningWater, log.morningPriority, log.morningGratitude].filter(Boolean).length;
  const eveningCount = [log.eveningDone, log.eveningTidy, log.eveningMoment].filter(Boolean).length;

  const morningItems: { key: keyof Pick<DailyRitualLog, 'morningWater' | 'morningPriority' | 'morningGratitude'>; label: string }[] = [
    {
      key: 'morningWater',
      label: isId ? 'Minum segelas air & tarik napas tenang' : 'Drink water & take a calm breath',
    },
    {
      key: 'morningPriority',
      label: isId ? 'Pilih 1–3 prioritas utama hari ini' : 'Pick 1–3 top priorities today',
    },
    {
      key: 'morningGratitude',
      label: isId ? '1 hal yang disyukuri pagi ini' : '1 thing I am grateful for this morning',
    },
  ];

  const eveningItems: { key: keyof Pick<DailyRitualLog, 'eveningDone' | 'eveningTidy' | 'eveningMoment'>; label: string }[] = [
    {
      key: 'eveningDone',
      label: isId ? 'Centang tugas yang sudah selesai' : 'Check off completed tasks',
    },
    {
      key: 'eveningTidy',
      label: isId ? 'Rapikan meja & siapkan hal untuk besok' : 'Tidy desk & prep for tomorrow',
    },
    {
      key: 'eveningMoment',
      label: isId ? 'Catat 1 momen baik hari ini' : 'Note 1 good moment from today',
    },
  ];

  return (
    <StationeryCard className="p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
          <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
            {isId ? 'Ritual Ringan Hari Ini' : 'Gentle Daily Rituals'}
          </h2>
        </div>
        <span className="rounded-full bg-[var(--bg-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink-secondary)]">
          {morningCount + eveningCount}/6 {isId ? 'selesai' : 'done'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* Pagi 3 Menit */}
        <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                <Sun className="h-4 w-4" />
              </span>
              <div>
                <div className="text-xs font-extrabold text-[var(--ink-primary)]">
                  {isId ? 'Pagi 3 Menit' : 'Morning 3-Min'}
                </div>
                <div className="text-[10px] text-[var(--ink-muted)]">
                  {isId ? 'Mulai hari dengan tenang' : 'Start gently'}
                </div>
              </div>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                morningCount === 3
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-[var(--bg-soft)] text-[var(--ink-secondary)]'
              }`}
            >
              {morningCount === 3 ? (isId ? 'Selesai!' : 'Done!') : `${morningCount}/3`}
            </span>
          </div>

          <div className="space-y-1.5">
            {morningItems.map((it) => {
              const checked = log[it.key];
              return (
                <button
                  key={it.key}
                  type="button"
                  onClick={() => updateLog({ [it.key]: !checked })}
                  className="flex min-h-[38px] w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition hover:bg-[var(--bg-soft)]/70"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                      checked
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                        : 'border-[var(--border-dashed)] bg-[var(--bg-card)]'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3" />}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      checked ? 'line-through text-[var(--ink-muted)]' : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    {it.label}
                  </span>
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={log.morningNote ?? ''}
            onChange={(e) => updateLog({ morningNote: e.target.value })}
            placeholder={isId ? 'Niat singkat pagi ini...' : 'One gentle intention for today...'}
            className="mt-2.5 w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1.5 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
        </div>

        {/* Reset Malam */}
        <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                <Moon className="h-4 w-4" />
              </span>
              <div>
                <div className="text-xs font-extrabold text-[var(--ink-primary)]">
                  {isId ? 'Reset Malam' : 'Evening Reset'}
                </div>
                <div className="text-[10px] text-[var(--ink-muted)]">
                  {isId ? 'Tutup hari tanpa beban' : 'Wind down peacefully'}
                </div>
              </div>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                eveningCount === 3
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-[var(--bg-soft)] text-[var(--ink-secondary)]'
              }`}
            >
              {eveningCount === 3 ? (isId ? 'Tenang!' : 'Restful!') : `${eveningCount}/3`}
            </span>
          </div>

          <div className="space-y-1.5">
            {eveningItems.map((it) => {
              const checked = log[it.key];
              return (
                <button
                  key={it.key}
                  type="button"
                  onClick={() => updateLog({ [it.key]: !checked })}
                  className="flex min-h-[38px] w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition hover:bg-[var(--bg-soft)]/70"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                      checked
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                        : 'border-[var(--border-dashed)] bg-[var(--bg-card)]'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3" />}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      checked ? 'line-through text-[var(--ink-muted)]' : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    {it.label}
                  </span>
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={log.eveningNote ?? ''}
            onChange={(e) => updateLog({ eveningNote: e.target.value })}
            placeholder={isId ? '1 momen baik hari ini...' : '1 good moment from today...'}
            className="mt-2.5 w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1.5 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
        </div>
      </div>
    </StationeryCard>
  );
};
