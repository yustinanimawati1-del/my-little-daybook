import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  Check,
  Clock,
  Edit3,
  History,
  Plus,
  Repeat,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getNextReminderDate,
  getNotificationPermission,
  requestBrowserNotificationPermission,
  showBrowserNotification,
  type BrowserNotificationPermission,
} from '../services/notificationService';
import type { ReminderItem, ReminderRepeat, ReminderSourceSection } from '../types';
import { formatDateByPreference, toLocalDateKey } from '../utils/dateUtils';
import { CloudDoodle, StarDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';

const SOURCE_SECTIONS: ReminderSourceSection[] = [
  'Daily Planner',
  'Calendar',
  'Goals',
  'Habits',
  'Meal Planner',
  'Grocery List',
  'Budget Tracker',
];

export const RemindersPage: React.FC = () => {
  const { user, planner, updatePlanner } = useApp();
  const [tab, setTab] = useState<'upcoming' | 'history'>('upcoming');
  const [sourceFilter, setSourceFilter] = useState<'All' | ReminderSourceSection>('All');
  const [permission, setPermission] = useState<BrowserNotificationPermission>(() =>
    getNotificationPermission(),
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => toLocalDateKey(new Date()));
  const [time, setTime] = useState('09:00');
  const [source, setSource] = useState<ReminderSourceSection>('Daily Planner');
  const [repeat, setRepeat] = useState<ReminderRepeat>('none');
  const [customIntervalDays, setCustomIntervalDays] = useState(3);
  const [notes, setNotes] = useState('');

  if (!user) return null;

  const showDoodles = user.showDoodles;
  const reminders = planner.reminderItems ?? [];

  const syncDashboardReminders = (items: ReminderItem[]) =>
    items
      .filter((r) => !r.completed)
      .slice(0, 4)
      .map((r) => ({
        id: r.id,
        title: r.title,
        dateTime: `${formatDateByPreference(r.date, user.dateFormat)}, ${r.time}`,
        source: r.source,
        completed: r.completed,
      }));

  const upcomingList = useMemo(
    () =>
      reminders
        .filter((r) => !r.completed)
        .filter((r) => (sourceFilter === 'All' ? true : r.source === sourceFilter))
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    [reminders, sourceFilter],
  );

  const historyList = useMemo(
    () =>
      reminders
        .filter((r) => r.completed)
        .filter((r) => (sourceFilter === 'All' ? true : r.source === sourceFilter))
        .sort((a, b) => (b.completedAt ?? b.date).localeCompare(a.completedAt ?? a.date)),
    [reminders, sourceFilter],
  );

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleRequestPermission = async () => {
    const res = await requestBrowserNotificationPermission();
    setPermission(res);
    if (res === 'granted') {
      showBrowserNotification(
        'My Little Daybook',
        'Gentle reminders are now enabled while your app is open!',
      );
      showToast('Browser notifications enabled!');
    } else if (res === 'denied') {
      showToast('Notifications were blocked in your browser settings.');
    }
  };

  const openNewModal = () => {
    setEditingId(null);
    setTitle('');
    setDate(toLocalDateKey(new Date()));
    setTime('09:00');
    setSource(sourceFilter === 'All' ? 'Daily Planner' : sourceFilter);
    setRepeat('none');
    setCustomIntervalDays(3);
    setNotes('');
    setModalOpen(true);
  };

  const openEditModal = (item: ReminderItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDate(item.date);
    setTime(item.time);
    setSource(item.source);
    setRepeat(item.repeat);
    setCustomIntervalDays(item.customIntervalDays ?? 3);
    setNotes(item.notes ?? '');
    setModalOpen(true);
  };

  const saveReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: ReminderItem = {
      id: editingId ?? `rem-${Date.now()}`,
      title: title.trim(),
      date,
      time,
      source,
      repeat,
      customIntervalDays: repeat === 'custom' ? Math.max(1, customIntervalDays) : undefined,
      completed: false,
      notes: notes.trim() || undefined,
    };

    updatePlanner((prev) => {
      const current = prev.reminderItems ?? [];
      const nextItems = editingId
        ? current.map((r) => (r.id === editingId ? { ...item, completed: r.completed } : r))
        : [item, ...current];
      return {
        ...prev,
        reminderItems: nextItems,
        reminders: syncDashboardReminders(nextItems),
      };
    });
    setModalOpen(false);
  };

  const completeReminder = (item: ReminderItem) => {
    updatePlanner((prev) => {
      const current = prev.reminderItems ?? [];
      const nowIso = new Date().toISOString();
      const nextItems = current.map((r) =>
        r.id === item.id ? { ...r, completed: true, completedAt: nowIso, snoozedUntil: undefined } : r,
      );

      // If repeating, schedule next occurrence automatically
      const nextDate = getNextReminderDate(item);
      if (nextDate) {
        nextItems.unshift({
          ...item,
          id: `rem-${Date.now()}`,
          date: nextDate,
          completed: false,
          completedAt: undefined,
          snoozedUntil: undefined,
          lastTriggeredAt: undefined,
        });
      }

      return {
        ...prev,
        reminderItems: nextItems,
        reminders: syncDashboardReminders(nextItems),
      };
    });
    showToast(
      item.repeat !== 'none'
        ? 'Completed! Next repeating reminder scheduled.'
        : 'Reminder moved to history.',
    );
  };

  const restoreReminder = (id: string) => {
    updatePlanner((prev) => {
      const nextItems = (prev.reminderItems ?? []).map((r) =>
        r.id === id ? { ...r, completed: false, completedAt: undefined } : r,
      );
      return {
        ...prev,
        reminderItems: nextItems,
        reminders: syncDashboardReminders(nextItems),
      };
    });
  };

  const snoozeReminder = (id: string, minutes: number) => {
    const until = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    updatePlanner((prev) => ({
      ...prev,
      reminderItems: (prev.reminderItems ?? []).map((r) =>
        r.id === id ? { ...r, snoozedUntil: until } : r,
      ),
    }));
    showToast(`Snoozed for ${minutes >= 60 ? `${minutes / 60} hour(s)` : `${minutes} minutes`}.`);
  };

  const deleteReminder = (id: string) => {
    if (!window.confirm('Delete this reminder?')) return;
    updatePlanner((prev) => {
      const nextItems = (prev.reminderItems ?? []).filter((r) => r.id !== id);
      return {
        ...prev,
        reminderItems: nextItems,
        reminders: syncDashboardReminders(nextItems),
      };
    });
  };

  const clearHistory = () => {
    if (historyList.length === 0) return;
    if (!window.confirm(`Clear ${historyList.length} completed reminder(s) from history?`)) return;
    updatePlanner((prev) => {
      const nextItems = (prev.reminderItems ?? []).filter((r) => !r.completed);
      return {
        ...prev,
        reminderItems: nextItems,
        reminders: syncDashboardReminders(nextItems),
      };
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          {showDoodles && <CloudDoodle size={36} className="shrink-0" />}
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              Reminders & Notifications
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              Gentle nudges connected to all your planner sections
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-95 sm:self-center"
        >
          <Plus className="h-4 w-4" /> New Reminder
        </button>
      </div>

      {/* Browser Notification Status Card */}
      <StationeryCard className="bg-[var(--bg-soft)]/60">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            {permission === 'granted' ? (
              <Bell className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <BellOff className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ink-muted)]" />
            )}
            <div>
              <div className="text-xs font-bold text-[var(--ink-primary)]">
                Browser Notifications:{' '}
                <span className="capitalize text-[var(--accent-primary)]">{permission}</span>
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                Browser notifications work while your browser or app is open. Exact alarms when the
                browser is fully closed require server-side push scheduling.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {permission !== 'granted' && permission !== 'unsupported' && (
              <button
                type="button"
                onClick={() => void handleRequestPermission()}
                className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white hover:opacity-95"
              >
                Enable Notifications
              </button>
            )}
            {permission === 'granted' && (
              <button
                type="button"
                onClick={() =>
                  showBrowserNotification('My Little Daybook', 'This is a gentle test reminder!')
                }
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
              >
                Test Notification
              </button>
            )}
          </div>
        </div>
      </StationeryCard>

      {feedback && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          <Check className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Tabs & Source Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex self-start rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] p-1">
          <button
            type="button"
            onClick={() => setTab('upcoming')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'upcoming'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            <Bell className="h-3.5 w-3.5" /> Upcoming ({upcomingList.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'history'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            <History className="h-3.5 w-3.5" /> History ({historyList.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', ...SOURCE_SECTIONS] as const).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                sourceFilter === src
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
              }`}
            >
              {src}
            </button>
          ))}
        </div>
      </div>

      {/* Upcoming Reminders */}
      {tab === 'upcoming' && (
        <div className="space-y-3">
          {upcomingList.length === 0 ? (
            <StationeryCard className="p-8 text-center">
              <StarDoodle size={34} className="mx-auto mb-2" />
              <p className="text-sm font-semibold text-[var(--ink-secondary)]">
                All caught up! No upcoming reminders in this view.
              </p>
            </StationeryCard>
          ) : (
            upcomingList.map((rem) => (
              <StationeryCard key={rem.id} className="p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => completeReminder(rem)}
                      aria-label={`Mark ${rem.title} complete`}
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--border-dashed)] bg-white hover:border-[var(--accent-primary)]"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[var(--ink-primary)]">
                          {rem.title}
                        </span>
                        <span className="rounded-full bg-[var(--accent-primary-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--ink-primary)]">
                          {rem.source}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2.5 text-[11px] text-[var(--ink-secondary)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDateByPreference(rem.date, user.dateFormat)} · {rem.time}
                        </span>
                        {rem.repeat !== 'none' && (
                          <span className="inline-flex items-center gap-1 capitalize">
                            <Repeat className="h-3 w-3" />
                            {rem.repeat === 'custom'
                              ? `Every ${rem.customIntervalDays ?? 2} days`
                              : rem.repeat}
                          </span>
                        )}
                        {rem.snoozedUntil && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            Snoozed
                          </span>
                        )}
                      </div>
                      {rem.notes && (
                        <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{rem.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => snoozeReminder(rem.id, 10)}
                      className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
                    >
                      Snooze 10m
                    </button>
                    <button
                      type="button"
                      onClick={() => snoozeReminder(rem.id, 60)}
                      className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
                    >
                      1h
                    </button>
                    <button
                      type="button"
                      onClick={() => completeReminder(rem)}
                      className="rounded-lg bg-[var(--accent-secondary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)] hover:opacity-90"
                    >
                      Done
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(rem)}
                      aria-label={`Edit ${rem.title}`}
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteReminder(rem.id)}
                      aria-label={`Delete ${rem.title}`}
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </StationeryCard>
            ))
          )}
        </div>
      )}

      {/* History Tab */}
      {tab === 'history' && (
        <div className="space-y-3">
          {historyList.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={clearHistory}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
              >
                Clear History
              </button>
            </div>
          )}
          {historyList.length === 0 ? (
            <StationeryCard className="p-8 text-center">
              <p className="text-sm font-semibold text-[var(--ink-secondary)]">
                No completed reminders in history yet.
              </p>
            </StationeryCard>
          ) : (
            historyList.map((rem) => (
              <StationeryCard key={rem.id} className="p-4 opacity-85">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold line-through text-[var(--ink-muted)]">
                        {rem.title}
                      </span>
                      <span className="rounded-full bg-[var(--bg-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-secondary)]">
                        {rem.source}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                      {formatDateByPreference(rem.date, user.dateFormat)} · {rem.time}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => restoreReminder(rem.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
                    >
                      <RotateCcw className="h-3 w-3" /> Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteReminder(rem.id)}
                      aria-label={`Delete ${rem.title}`}
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </StationeryCard>
            ))
          )}
        </div>
      )}

      {/* Reminder Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit Reminder' : 'New Reminder'}
            className="paper-card w-full max-w-md p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {editingId ? 'Edit Reminder' : 'New Reminder'}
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

            <form onSubmit={saveReminder} className="space-y-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Reminder title..."
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Time
                  </label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Planner Section
                  </label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value as ReminderSourceSection)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  >
                    {SOURCE_SECTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Repeat
                  </label>
                  <select
                    value={repeat}
                    onChange={(e) => setRepeat(e.target.value as ReminderRepeat)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  >
                    <option value="none">One-time</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="custom">Custom interval</option>
                  </select>
                </div>
              </div>

              {repeat === 'custom' && (
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Repeat every (days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={customIntervalDays}
                    onChange={(e) => setCustomIntervalDays(Number(e.target.value))}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
              )}

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes (optional)..."
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold text-[var(--ink-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  {editingId ? 'Save Changes' : 'Create Reminder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
