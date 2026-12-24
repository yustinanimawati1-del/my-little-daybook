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
  const { user, planner, updatePlanner } = useApp();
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
    <div className="fixed right-4 bottom-20 z-40 w-[calc(100%-2rem)] max-w-sm md:bottom-5">
      <div className="paper-card flex items-start gap-3 border-2 border-[var(--accent-primary)] bg-[var(--bg-card)] p-3.5 shadow-lg">
        <div className="rounded-xl bg-[var(--accent-primary-soft)] p-2 text-[var(--accent-primary)] shrink-0">
          <Bell className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold uppercase text-[var(--accent-primary)]">
            {activeAlert.source}
          </div>
          <div className="text-xs font-bold text-[var(--ink-primary)]">{activeAlert.title}</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleSnooze}
              className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-secondary)]"
            >
              Snooze {snoozeMinutes}m
            </button>
            <button
              type="button"
              onClick={handleComplete}
              className="rounded-lg bg-[var(--accent-primary)] px-2.5 py-1 text-[11px] font-bold text-white"
            >
              Mark Done
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveAlert(null)}
          aria-label="Dismiss reminder"
          className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
