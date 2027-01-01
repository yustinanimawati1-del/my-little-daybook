import React, { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  getNextReminderDate,
  isReminderDueNow,
  showBrowserNotification,
} from '../../services/notificationService';
import type { ReminderItem } from '../../types';

export const ReminderSchedulerBanner: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const [activeAlert, setActiveAlert] = useState<ReminderItem | null>(null);

  useEffect(() => {
    if (!user || user.notificationsEnabled === false) return;

    const checkDue = () => {
      const list = planner.reminderItems ?? [];
      const now = new Date();
      const due = list.find((r) => isReminderDueNow(r, now));
      if (!due) return;

      showBrowserNotification(`Daybook Reminder (${due.source})`, due.title);
      setActiveAlert(due);

      const nowIso = now.toISOString();
      updatePlanner((prev) => ({
        ...prev,
        reminderItems: (prev.reminderItems ?? []).map((r) =>
          r.id === due.id ? { ...r, lastTriggeredAt: nowIso } : r,
        ),
      }));
    };

    checkDue();
    const timer = window.setInterval(checkDue, 30_000);
    return () => window.clearInterval(timer);
  }, [user, planner.reminderItems, updatePlanner]);

  // Auto-dismiss toast gently after 8 seconds
  useEffect(() => {
    if (!activeAlert) return;
    const hideTimer = window.setTimeout(() => setActiveAlert(null), 8000);
    return () => window.clearTimeout(hideTimer);
  }, [activeAlert]);

  if (!activeAlert || !user || user.notificationsEnabled === false) return null;

  const snoozeMinutes = user.defaultSnoozeMinutes ?? 10;

  const handleSnooze = () => {
    const until = new Date(Date.now() + snoozeMinutes * 60 * 1000).toISOString();
    updatePlanner((prev) => ({
      ...prev,
      reminderItems: (prev.reminderItems ?? []).map((r) =>
        r.id === activeAlert.id ? { ...r, snoozedUntil: until } : r,
      ),
    }));
    setActiveAlert(null);
  };

  const handleComplete = () => {
    updatePlanner((prev) => {
      const current = prev.reminderItems ?? [];
      const nowIso = new Date().toISOString();
      const nextItems = current.map((r) =>
        r.id === activeAlert.id
          ? { ...r, completed: true, completedAt: nowIso, snoozedUntil: undefined }
          : r,
      );
      const nextDate = getNextReminderDate(activeAlert);
      if (nextDate) {
        nextItems.unshift({
          ...activeAlert,
          id: `rem-${Date.now()}`,
          date: nextDate,
          completed: false,
          completedAt: undefined,
          snoozedUntil: undefined,
          lastTriggeredAt: undefined,
        });
      }
      return { ...prev, reminderItems: nextItems };
    });
    setActiveAlert(null);
  };

  return (
    <div className="fixed right-5 bottom-24 z-40 w-[calc(100%-2.5rem)] max-w-xs md:right-6 md:bottom-6">
      <div className="paper-card flex items-start gap-2.5 border border-[var(--accent-primary)]/60 bg-[var(--bg-card)]/95 p-3 shadow-md backdrop-blur-xs">
        <div className="rounded-lg bg-[var(--accent-primary-soft)] p-1.5 text-[var(--accent-primary)] shrink-0">
          <Bell className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--accent-primary)]">
            {activeAlert.source}
          </div>
          <div className="mt-0.5 text-xs font-bold leading-snug text-[var(--ink-primary)]">
            {activeAlert.title}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleSnooze}
              className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1 text-[10px] font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
            >
              {isId ? `Tunda ${snoozeMinutes}m` : `Snooze ${snoozeMinutes}m`}
            </button>
            <button
              type="button"
              onClick={handleComplete}
              className="rounded-lg bg-[var(--accent-primary)] px-2.5 py-1 text-[10px] font-bold text-white hover:opacity-95"
            >
              {isId ? 'Selesai' : 'Mark Done'}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveAlert(null)}
          aria-label={isId ? 'Tutup pengingat' : 'Dismiss reminder'}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)] hover:text-[var(--ink-primary)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
