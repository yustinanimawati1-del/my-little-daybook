import React, { useMemo, useState } from 'react';
import { Check, Edit3, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { HabitFrequency, HabitItem } from '../types';
import {
  addDays,
  calculateHabitStreak,
  getGentleHabitStreak,
  parseLocalDateKey,
  toLocalDateKey,
} from '../utils/dateUtils';
import { PlantDoodle, StrawberryDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';

const HABIT_COLORS = ['#BFE3D8', '#F7B7C8', '#FBE6A2', '#DCD4F5', '#CFE7F8'];

export const HabitTrackerPage: React.FC = () => {
  const { user, language, locale, t, planner, updatePlanner } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);
  const dayNames = Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, 7 + i).toLocaleDateString(locale, { weekday: 'short' }),
  );
  const [freqFilter, setFreqFilter] = useState<'all' | HabitFrequency>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [customDays, setCustomDays] = useState<number[]>([1, 3, 5]);
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [notes, setNotes] = useState('');

  if (!user) return null;

  const todayKey = toLocalDateKey(new Date());
  const last7Days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(todayKey, i - 6)),
    [todayKey],
  );

  const habits = planner.habitItems ?? [];
  const filteredHabits =
    freqFilter === 'all' ? habits : habits.filter((h) => h.frequency === freqFilter);
  const showDoodles = user.showDoodles && user.theme !== 'minimal-mono' && user.theme !== 'burgundy-rose' && user.theme !== 'cloud-blue';

  const syncHabitPreviews = (items: HabitItem[]) =>
    items.slice(0, 4).map((h) => ({
      id: h.id,
      title: h.title,
      streak: calculateHabitStreak(h.completedDates, todayKey),
      completedToday: h.completedDates.includes(todayKey),
      frequency: (h.frequency === 'custom' ? 'daily' : h.frequency) as
        | 'daily'
        | 'weekly'
        | 'monthly',
      color: h.color,
    }));

  const openNewHabit = () => {
    setEditingId(null);
    setTitle('');
    setFrequency('daily');
    setCustomDays([1, 3, 5]);
    setColor(HABIT_COLORS[0]);
    setNotes('');
    setModalOpen(true);
  };

  const openEditHabit = (h: HabitItem) => {
    setEditingId(h.id);
    setTitle(h.title);
    setFrequency(h.frequency);
    setCustomDays(h.customDays.length ? h.customDays : [1, 3, 5]);
    setColor(h.color);
    setNotes(h.notes);
    setModalOpen(true);
  };

  const saveHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    updatePlanner((prev) => {
      const current = prev.habitItems ?? [];
      let nextItems: HabitItem[];
      if (editingId) {
        nextItems = current.map((h) =>
          h.id === editingId
            ? {
                ...h,
                title: title.trim(),
                frequency,
                customDays: frequency === 'custom' ? customDays : [0, 1, 2, 3, 4, 5, 6],
                color,
                notes: notes.trim(),
              }
            : h,
        );
      } else {
        const created: HabitItem = {
          id: `hab-${Date.now()}`,
          title: title.trim(),
          frequency,
          customDays: frequency === 'custom' ? customDays : [0, 1, 2, 3, 4, 5, 6],
          color,
          notes: notes.trim(),
          completedDates: [],
        };
        nextItems = [...current, created];
      }
      return {
        ...prev,
        habitItems: nextItems,
        habits: syncHabitPreviews(nextItems),
      };
    });
    setModalOpen(false);
  };

  const deleteHabit = (id: string) => {
    if (!window.confirm('Delete this habit?')) return;
    updatePlanner((prev) => {
      const nextItems = (prev.habitItems ?? []).filter((h) => h.id !== id);
      return {
        ...prev,
        habitItems: nextItems,
        habits: syncHabitPreviews(nextItems),
      };
    });
  };

  const toggleDateForHabit = (habitId: string, dateKey: string) => {
    updatePlanner((prev) => {
      const nextItems = (prev.habitItems ?? []).map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateKey);
        const completedDates = exists
          ? h.completedDates.filter((d) => d !== dateKey)
          : [...h.completedDates, dateKey];
        return { ...h, completedDates };
      });
      return {
        ...prev,
        habitItems: nextItems,
        habits: syncHabitPreviews(nextItems),
      };
    });
  };

  const toggleCustomDay = (dayIdx: number) => {
    setCustomDays((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx],
    );
  };

  // Gentle weekly summary
  const totalCheckInsThisWeek = habits.reduce(
    (sum, h) => sum + last7Days.filter((d) => h.completedDates.includes(d)).length,
    0,
  );
  const completedTodayCount = habits.filter((h) => h.completedDates.includes(todayKey)).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-2.5">
          {showDoodles && <PlantDoodle size={36} />}
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {t('habits.title')}
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {t('habits.subtitle')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openNewHabit}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-95 sm:self-center"
        >
          <Plus className="h-4 w-4" /> {t('habits.newHabit')}
        </button>
      </div>

      {/* Gentle Progress Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StationeryCard className="bg-[var(--bg-soft-alt)]/70">
          <div className="text-xs font-bold text-[var(--ink-secondary)]">
            {tx('Today’s Check-ins', 'Check-in Hari Ini')}
          </div>
          <div className="font-hand mt-1 text-3xl font-bold text-[var(--ink-primary)]">
            {completedTodayCount} / {habits.length}
          </div>
          <p className="text-[11px] text-[var(--ink-muted)]">
            {tx('Every little check-in counts!', 'Setiap langkah kecil berarti!')}
          </p>
        </StationeryCard>
        <StationeryCard className="bg-[var(--bg-soft)]/70">
          <div className="text-xs font-bold text-[var(--ink-secondary)]">
            {tx('7-Day Check-ins', 'Check-in 7 Hari')}
          </div>
          <div className="font-hand mt-1 text-3xl font-bold text-[var(--ink-primary)]">
            {totalCheckInsThisWeek}
          </div>
          <p className="text-[11px] text-[var(--ink-muted)]">
            {tx('Moments cared for this week', 'Momen yang dirawat minggu ini')}
          </p>
        </StationeryCard>
        <StationeryCard className="flex items-center gap-3">
          {showDoodles && <StrawberryDoodle size={34} className="shrink-0" />}
          <div>
            <div className="text-xs font-bold text-[var(--ink-primary)]">
              {tx('Gentle Reminder', 'Pengingat Lembut')}
            </div>
            <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
              {tx(
                'Missing a day doesn’t erase your progress. Simply pick up again tomorrow.',
                'Melewatkan satu hari tidak menghapus progresmu. Lanjutkan lagi besok dengan tenang.',
              )}
            </p>
          </div>
        </StationeryCard>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'daily', 'weekly', 'monthly', 'custom'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFreqFilter(f)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              freqFilter === f
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
            }`}
          >
            {f === 'all'
              ? tx('All Habits', 'Semua Kebiasaan')
              : f === 'daily'
                ? tx('Daily', 'Harian')
                : f === 'weekly'
                  ? tx('Weekly', 'Mingguan')
                  : f === 'monthly'
                    ? tx('Monthly', 'Bulanan')
                    : tx('Custom', 'Kustom')}
          </button>
        ))}
      </div>

      {/* Habit List */}
      {filteredHabits.length === 0 ? (
        <StationeryCard className="p-8 text-center">
          <p className="text-sm font-semibold text-[var(--ink-secondary)]">
            {tx(
              'No habits in this view yet. Add one when you feel inspired.',
              'Belum ada kebiasaan di tampilan ini. Tambahkan saat kamu terinspirasi.',
            )}
          </p>
        </StationeryCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredHabits.map((habit) => {
            const gentle = getGentleHabitStreak(habit.completedDates, todayKey);
            return (
              <StationeryCard key={habit.id} washi washiColor={habit.color}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ backgroundColor: habit.color }}
                      />
                      <span className="rounded-full bg-[var(--bg-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]">
                        {habit.frequency === 'custom'
                          ? `${tx('Custom', 'Kustom')} (${habit.customDays.map((d) => dayNames[d]).join(', ')})`
                          : habit.frequency === 'daily'
                            ? tx('Daily', 'Harian')
                            : habit.frequency === 'weekly'
                              ? tx('Weekly', 'Mingguan')
                              : tx('Monthly', 'Bulanan')}
                      </span>
                      <span
                        className="rounded-full bg-[var(--bg-soft-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-primary)]"
                        title={
                          gentle.isPaused
                            ? tx(
                                'Rest is also part of growing.',
                                'Istirahat itu juga bagian dari tumbuh.',
                              )
                            : undefined
                        }
                      >
                        {gentle.isPaused
                          ? `${gentle.streak} ${tx('d paused · rest is growth', 'hari dijeda · istirahat itu juga bagian dari tumbuh')}`
                          : gentle.streak === 0
                            ? tx('Ready to start gently', 'Siap dimulai pelan')
                            : `${gentle.streak} ${tx('d gentle streak', 'hari beruntun')}`}
                      </span>
                    </div>
                    <h2 className="font-round mt-1.5 text-base font-bold text-[var(--ink-primary)]">
                      {habit.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditHabit(habit)}
                      aria-label="Edit habit"
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteHabit(habit.id)}
                      aria-label="Delete habit"
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* 7-Day Check-In Strip */}
                <div className="mt-3 grid grid-cols-7 gap-1.5">
                  {last7Days.map((dKey) => {
                    const dt = parseLocalDateKey(dKey);
                    const done = habit.completedDates.includes(dKey);
                    const isToday = dKey === todayKey;
                    return (
                      <button
                        key={dKey}
                        type="button"
                        onClick={() => toggleDateForHabit(habit.id, dKey)}
                        className={`flex flex-col items-center rounded-xl border py-1.5 text-[10px] font-bold transition ${
                          done
                            ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--ink-primary)]'
                            : isToday
                              ? 'border-[var(--accent-primary)] bg-[var(--bg-paper)] text-[var(--ink-primary)]'
                              : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-muted)]'
                        }`}
                      >
                        <span>{dayNames[dt.getDay()].slice(0, 3)}</span>
                        <span className="mt-1 flex h-5 w-5 items-center justify-center rounded-full border border-black/10 bg-white">
                          {done ? <Check className="h-3 w-3 text-emerald-600" /> : dt.getDate()}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {habit.notes && (
                  <p className="mt-3 rounded-xl bg-[var(--bg-paper)] px-3 py-2 text-[11px] text-[var(--ink-secondary)]">
                    {habit.notes}
                  </p>
                )}
              </StationeryCard>
            );
          })}
        </div>
      )}

      {/* Habit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit Habit' : 'New Habit'}
            className="paper-card w-full max-w-md p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {editingId ? tx('Edit Habit', 'Edit Kebiasaan') : tx('Add a Gentle Habit', 'Tambah Kebiasaan Baru')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={saveHabit} className="space-y-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={tx('e.g., Stretch for 5 minutes...', 'mis. Peregangan 5 menit...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {tx('Schedule', 'Jadwal')}
                </label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as HabitFrequency)}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
                >
                  <option value="daily">{tx('Daily', 'Harian')}</option>
                  <option value="weekly">{tx('Weekly', 'Mingguan')}</option>
                  <option value="monthly">{tx('Monthly', 'Bulanan')}</option>
                  <option value="custom">{tx('Custom Days', 'Hari Tertentu')}</option>
                </select>
              </div>

              {frequency === 'custom' && (
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Choose days', 'Pilih hari')}
                  </label>
                  <div className="grid grid-cols-7 gap-1">
                    {dayNames.map((name, idx) => {
                      const active = customDays.includes(idx);
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => toggleCustomDay(idx)}
                          className={`rounded-lg border py-1.5 text-[11px] font-bold ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                              : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          {name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {tx('Pastel Tag Color', 'Warna Label Pastel')}
                </label>
                <div className="flex items-center gap-2">
                  {HABIT_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      aria-label={`Color ${c}`}
                      className={`h-6 w-6 rounded-full border ${
                        color === c ? 'ring-2 ring-[var(--accent-primary)]' : 'border-black/15'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={tx('Encouraging note or cue...', 'Catatan penyemangat atau pengingat...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold text-[var(--ink-secondary)]"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  {editingId ? tx('Save Changes', 'Simpan Perubahan') : tx('Create Habit', 'Buat Kebiasaan')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
