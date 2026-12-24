import React, { useState } from 'react';
import { ArrowLeft, Check, Plus, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AvatarDoodle } from '../doodles/DoodleIcons';

export const CompactWidgetView: React.FC<{ onExitWidgetMode: () => void }> = ({
  onExitWidgetMode,
}) => {
  const { user, t, planner, togglePriority, addPriority, toggleHabitToday } = useApp();
  const [quickTask, setQuickTask] = useState('');

  if (!user) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTask.trim()) return;
    addPriority(quickTask.trim(), 'medium');
    setQuickTask('');
  };

  return (
    <div className="stationery-grid-bg flex min-h-screen items-center justify-center p-4">
      <div className="paper-card washi-tape w-full max-w-md space-y-4 p-5">
        {/* Widget Header */}
        <div className="flex items-center justify-between gap-2 border-b border-dashed border-[var(--border-dashed)] pb-3">
          <div className="flex items-center gap-2.5">
            <AvatarDoodle avatar={user.avatar} size={36} />
            <div>
              <h1 className="font-hand text-2xl font-bold leading-none text-[var(--ink-primary)]">
                My Little Daybook
              </h1>
              <p className="text-[11px] font-semibold text-[var(--ink-secondary)]">
                {t('dashboard.widgetMode')} · {user.displayName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onExitWidgetMode}
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t('nav.dashboard')}</span>
          </button>
        </div>

        {/* Quick Add Priority */}
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={quickTask}
            onChange={(e) => setQuickTask(e.target.value)}
            placeholder={t('dashboard.addPriorityPlaceholder')}
            className="min-w-0 flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
          />
          <button
            type="submit"
            aria-label={t('common.add')}
            className="rounded-xl bg-[var(--accent-primary)] px-3 py-2 text-white"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>

        {/* Priorities */}
        <div>
          <div className="mb-1.5 text-xs font-bold text-[var(--ink-secondary)]">
            {t('dashboard.priorities')}
          </div>
          <div className="space-y-1.5">
            {planner.priorities.slice(0, 4).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePriority(p.id)}
                className="flex w-full items-center gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-left"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    p.completed
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                      : 'border-[var(--border-dashed)] bg-white'
                  }`}
                >
                  {p.completed && <Check className="h-2.5 w-2.5" />}
                </span>
                <span
                  className={`flex-1 truncate text-xs font-semibold ${
                    p.completed
                      ? 'line-through text-[var(--ink-muted)]'
                      : 'text-[var(--ink-primary)]'
                  }`}
                >
                  {p.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Habits */}
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[var(--ink-secondary)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{t('dashboard.habits')}</span>
          </div>
          <div className="space-y-1.5">
            {planner.habits.slice(0, 3).map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => toggleHabitToday(h.id)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-left"
              >
                <span className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                  {h.title}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    h.completedToday
                      ? 'bg-[var(--accent-secondary-soft)] text-emerald-800'
                      : 'bg-[var(--bg-soft)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {h.streak}d
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
