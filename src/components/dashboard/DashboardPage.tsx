import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  LayoutGrid,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../data/countries';
import { getQuoteForToday } from '../../data/quotes';
import type { CustomWidget, DashboardWidgetId, DateFormat, PriorityLevel } from '../../types';
import { parseLocalDateKey, toLocalDateKey } from '../../utils/dateUtils';
import {
  AvatarDoodle,
  BreadDoodle,
  CloudDoodle,
  FlowerDoodle,
  HeartDoodle,
  PlantDoodle,
  ShoppingBasketDoodle,
  StarDoodle,
  StrawberryDoodle,
  TeacupDoodle,
} from '../doodles/DoodleIcons';
import { StationeryCard } from '../ui/StationeryCard';
import { CreateWidgetModal } from './CreateWidgetModal';
import { CustomizeDashboardModal } from './CustomizeDashboardModal';

function formatUserDate(date: Date, format: DateFormat): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  if (format === 'MM/DD/YYYY') return `${m}/${d}/${y}`;
  if (format === 'YYYY-MM-DD') return `${y}-${m}-${d}`;
  return `${d}/${m}/${y}`;
}

function getGreetingKey(): 'greeting.morning' | 'greeting.afternoon' | 'greeting.evening' {
  const hour = new Date().getHours();
  if (hour < 12) return 'greeting.morning';
  if (hour < 17) return 'greeting.afternoon';
  return 'greeting.evening';
}

export const DashboardPage: React.FC = () => {
  const {
    user,
    locale,
    t,
    planner,
    setActiveSection,
    setWidgetMode,
    togglePriority,
    addPriority,
    toggleScheduleBlock,
    toggleHabitToday,
    toggleReminder,
    toggleGrocery,
    updatePlanner,
  } = useApp();

  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [createWidgetOpen, setCreateWidgetOpen] = useState(false);
  const [newPriorityText, setNewPriorityText] = useState('');
  const [newPriorityLevel, setNewPriorityLevel] = useState<PriorityLevel>('medium');

  const quote = useMemo(() => getQuoteForToday(), []);
  const now = useMemo(() => new Date(), []);

  if (!user) return null;

  const showDoodles = user.showDoodles;
  const visibleWidgets = user.dashboardPreferences.widgetOrder.filter(
    (id) => !user.dashboardPreferences.hiddenWidgets.includes(id),
  );
  const customWidgets = planner.customWidgets ?? [];

  // Mini Calendar Grid
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset =
    user.firstDayOfWeek === 'monday' ? (firstDayOfMonth + 6) % 7 : firstDayOfMonth;
  const dayHeaders =
    user.firstDayOfWeek === 'monday'
      ? ['M', 'T', 'W', 'T', 'F', 'S', 'S']
      : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const handleAddPriority = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPriorityText.trim()) return;
    addPriority(newPriorityText, newPriorityLevel);
    setNewPriorityText('');
  };

  const toggleCustomChecklist = (widgetId: string, itemId: string) => {
    updatePlanner((prev) => ({
      ...prev,
      customWidgets: (prev.customWidgets ?? []).map((w) =>
        w.id === widgetId
          ? {
              ...w,
              items: (w.items ?? []).map((it) =>
                it.id === itemId ? { ...it, done: !it.done } : it,
              ),
            }
          : w,
      ),
    }));
  };

  const deleteCustomWidget = (widgetId: string) => {
    updatePlanner((prev) => ({
      ...prev,
      customWidgets: (prev.customWidgets ?? []).filter((w) => w.id !== widgetId),
    }));
  };

  const groceryTotal = planner.groceries.reduce((sum, item) => sum + item.estimatedPrice, 0);
  const groceryRemaining = planner.groceries.filter((g) => !g.purchased).length;

  const renderCustomWidget = (cw: CustomWidget) => {
    const todayKey = toLocalDateKey(now);
    const daysDiff = cw.targetDate
      ? Math.ceil(
          (parseLocalDateKey(cw.targetDate).getTime() - parseLocalDateKey(todayKey).getTime()) /
            (1000 * 60 * 60 * 24),
        )
      : 0;

    return (
      <StationeryCard
        key={cw.id}
        washi
        className="flex flex-col justify-between"
      >
        <div
          className="rounded-xl p-3"
          style={{ backgroundColor: cw.color }}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="font-round text-sm font-bold text-[#3F3538]">{cw.title}</h2>
            <button
              type="button"
              onClick={() => deleteCustomWidget(cw.id)}
              aria-label={`Remove ${cw.title}`}
              className="rounded p-1 text-[#7A6B6E] hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {cw.kind === 'note' && (
            <p className="whitespace-pre-wrap text-xs text-[#4A3C39]">
              {cw.content || '—'}
            </p>
          )}

          {cw.kind === 'countdown' && (
            <div className="py-2 text-center">
              <div className="font-hand text-4xl font-bold text-[#3F3538]">
                {daysDiff >= 0 ? `${daysDiff}` : '0'}
              </div>
              <div className="text-[11px] font-semibold text-[#6F6266]">
                {cw.targetDate}
              </div>
            </div>
          )}

          {cw.kind === 'checklist' && (
            <div className="space-y-1.5">
              {(cw.items ?? []).map((it) => (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => toggleCustomChecklist(cw.id, it.id)}
                  className="flex w-full items-center gap-2 text-left text-xs text-[#3F3538]"
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      it.done
                        ? 'border-[#E889A2] bg-[#E889A2] text-white'
                        : 'border-[#C9B8B2] bg-white'
                    }`}
                  >
                    {it.done && <Check className="h-2.5 w-2.5" />}
                  </span>
                  <span className={it.done ? 'line-through opacity-60' : ''}>{it.text}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </StationeryCard>
    );
  };

  const renderWidget = (widgetId: DashboardWidgetId) => {
    switch (widgetId) {
      case 'schedule':
        return (
          <StationeryCard key="schedule" washi washiColor="var(--accent-butter)">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {showDoodles && <TeacupDoodle size={28} />}
                <div>
                  <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                    {t('dashboard.schedule')}
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {t('dashboard.scheduleSub')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('daily')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                {t('dashboard.open')} <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="space-y-2">
              {planner.schedule.map((block) => (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => toggleScheduleBlock(block.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-left transition hover:bg-[var(--bg-soft)]"
                >
                  <span
                    className="h-3 w-3 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: block.color }}
                  />
                  <span className="w-11 shrink-0 text-xs font-bold text-[var(--ink-secondary)]">
                    {block.time}
                  </span>
                  <span
                    className={`flex-1 text-xs font-semibold ${
                      block.completed
                        ? 'line-through text-[var(--ink-muted)]'
                        : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    {block.title}
                  </span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      block.completed
                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                        : 'border-[var(--border-dashed)]'
                    }`}
                  >
                    {block.completed && <Check className="h-3 w-3" />}
                  </span>
                </button>
              ))}
            </div>
          </StationeryCard>
        );

      case 'priorities':
        return (
          <StationeryCard key="priorities" washi washiColor="var(--accent-primary-soft)">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {showDoodles && <StarDoodle size={24} />}
                <div>
                  <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                    {t('dashboard.priorities')}
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {planner.priorities.filter((p) => p.completed).length} /{' '}
                    {planner.priorities.length} {t('dashboard.doneOf')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('daily')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                {t('dashboard.planner')} <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <form onSubmit={handleAddPriority} className="mb-3 flex gap-2">
              <input
                type="text"
                value={newPriorityText}
                onChange={(e) => setNewPriorityText(e.target.value)}
                placeholder={t('dashboard.addPriorityPlaceholder')}
                className="min-w-0 flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
              />
              <select
                value={newPriorityLevel}
                onChange={(e) => setNewPriorityLevel(e.target.value as PriorityLevel)}
                aria-label="Priority level"
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1.5 text-xs font-semibold text-[var(--ink-secondary)]"
              >
                <option value="high">High</option>
                <option value="medium">Med</option>
                <option value="low">Low</option>
              </select>
              <button
                type="submit"
                aria-label={t('common.add')}
                className="inline-flex items-center justify-center rounded-xl bg-[var(--accent-primary)] px-2.5 py-1.5 text-white hover:opacity-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>

            <div className="space-y-2">
              {planner.priorities.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => togglePriority(task.id)}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-left transition hover:bg-[var(--bg-soft)]"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      task.completed
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                        : 'border-[var(--border-dashed)] bg-white'
                    }`}
                  >
                    {task.completed && <Check className="h-3 w-3" />}
                  </span>
                  <span
                    className={`flex-1 text-xs font-semibold ${
                      task.completed
                        ? 'line-through text-[var(--ink-muted)]'
                        : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    {task.title}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      task.priority === 'high'
                        ? 'bg-rose-100 text-rose-700'
                        : task.priority === 'medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {task.priority}
                  </span>
                </button>
              ))}
            </div>
          </StationeryCard>
        );

      case 'calendar':
        return (
          <StationeryCard key="calendar" washi washiColor="var(--accent-sky)">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                  {now.toLocaleString(locale, { month: 'long', year: 'numeric' })}
                </h2>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  {t('dashboard.startsOn')}{' '}
                  {user.firstDayOfWeek === 'monday' ? t('dashboard.monday') : t('dashboard.sunday')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('calendar')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                {t('dashboard.fullView')} <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
              {dayHeaders.map((d, i) => (
                <div key={i} className="py-1 font-bold text-[var(--ink-muted)]">
                  {d}
                </div>
              ))}
              {Array.from({ length: startOffset }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const isToday = dayNum === now.getDate();
                return (
                  <div
                    key={dayNum}
                    className={`flex h-7 items-center justify-center rounded-full text-xs font-semibold ${
                      isToday
                        ? 'bg-[var(--accent-primary)] font-bold text-white shadow-xs'
                        : 'text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
                    }`}
                  >
                    {dayNum}
                  </div>
                );
              })}
            </div>
          </StationeryCard>
        );

      case 'habits':
        return (
          <StationeryCard key="habits" washi washiColor="var(--accent-secondary-soft)">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {showDoodles && <PlantDoodle size={28} />}
                <div>
                  <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                    {t('dashboard.habits')}
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)]">{t('dashboard.habitsSub')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('habits')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                {t('dashboard.allHabits')} <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="space-y-2">
              {planner.habits.map((habit) => (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => toggleHabitToday(habit.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-left transition hover:bg-[var(--bg-soft)]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        habit.completedToday
                          ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                          : 'border-[var(--border-dashed)] bg-white'
                      }`}
                    >
                      {habit.completedToday && <Check className="h-3 w-3" />}
                    </span>
                    <span className="text-xs font-semibold leading-snug text-[var(--ink-primary)]">
                      {habit.title}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--bg-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-secondary)]">
                    {habit.streak}d {t('dashboard.streak')}
                  </span>
                </button>
              ))}
            </div>
          </StationeryCard>
        );

      case 'goals':
        return (
          <StationeryCard key="goals" washi washiColor="var(--accent-lavender)">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {showDoodles && <HeartDoodle size={22} />}
                <div>
                  <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                    {t('dashboard.goals')}
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)]">{t('dashboard.goalsSub')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('goals')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                {t('nav.goals')} <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="space-y-3">
              {planner.goals.map((goal) => (
                <div key={goal.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-[var(--ink-primary)]">
                      {goal.title}
                    </span>
                    <span className="shrink-0 font-bold text-[var(--ink-secondary)]">
                      {goal.progress}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-soft)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </StationeryCard>
        );

      case 'reminders':
        return (
          <StationeryCard key="reminders">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {showDoodles && <CloudDoodle size={28} />}
                <div>
                  <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                    {t('dashboard.reminders')}
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {t('dashboard.remindersSub')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('reminders')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                {t('dashboard.manage')} <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="space-y-2">
              {planner.reminders.map((rem) => (
                <button
                  key={rem.id}
                  type="button"
                  onClick={() => toggleReminder(rem.id)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-left hover:bg-[var(--bg-soft)]"
                >
                  <div className="min-w-0">
                    <div
                      className={`truncate text-xs font-semibold ${
                        rem.completed
                          ? 'line-through text-[var(--ink-muted)]'
                          : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {rem.title}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      {rem.dateTime} · {rem.source}
                    </div>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      rem.completed
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                        : 'border-[var(--border-dashed)]'
                    }`}
                  >
                    {rem.completed && <Check className="h-3 w-3" />}
                  </span>
                </button>
              ))}
            </div>
          </StationeryCard>
        );

      case 'meals':
        return (
          <StationeryCard key="meals">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {showDoodles && <BreadDoodle size={28} />}
                <div>
                  <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                    {t('dashboard.meals')}
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)]">{t('dashboard.mealsSub')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('meals')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                {t('dashboard.menu')} <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {planner.meals.map((meal) => (
                <div
                  key={meal.id}
                  className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wide text-[var(--accent-primary)]">
                    {meal.category}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[var(--ink-primary)]">
                    {meal.name}
                  </div>
                </div>
              ))}
            </div>
          </StationeryCard>
        );

      case 'groceries':
        return (
          <StationeryCard key="groceries">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {showDoodles && <ShoppingBasketDoodle size={28} />}
                <div>
                  <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                    {t('dashboard.groceries')}
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {groceryRemaining} {t('dashboard.left')} ·{' '}
                    {formatCurrency(groceryTotal, user.currency)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('groceries')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                {t('dashboard.list')} <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="space-y-1.5">
              {planner.groceries.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleGrocery(item.id)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-left hover:bg-[var(--bg-soft)]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        item.purchased
                          ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                          : 'border-[var(--border-dashed)]'
                      }`}
                    >
                      {item.purchased && <Check className="h-2.5 w-2.5" />}
                    </span>
                    <span
                      className={`truncate text-xs font-semibold ${
                        item.purchased
                          ? 'line-through text-[var(--ink-muted)]'
                          : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {item.name}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] text-[var(--ink-secondary)]">
                    {item.quantity}
                  </span>
                </button>
              ))}
            </div>
          </StationeryCard>
        );

      case 'budget': {
        const spentPct = Math.min(
          100,
          Math.round((planner.budget.expenses / Math.max(1, planner.budget.monthlyBudget)) * 100),
        );
        return (
          <StationeryCard key="budget">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {showDoodles && <StrawberryDoodle size={26} />}
                <div>
                  <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                    {t('dashboard.budget')}
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {spentPct}% {t('dashboard.budgetUsed')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('budget')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                {t('dashboard.details')} <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-[var(--bg-soft-alt)] p-2">
                <div className="text-[10px] font-bold text-[var(--ink-secondary)]">
                  {t('dashboard.income')}
                </div>
                <div className="mt-0.5 text-xs font-extrabold text-[var(--ink-primary)]">
                  {formatCurrency(planner.budget.income, user.currency)}
                </div>
              </div>
              <div className="rounded-xl bg-[var(--bg-soft)] p-2">
                <div className="text-[10px] font-bold text-[var(--ink-secondary)]">
                  {t('dashboard.spent')}
                </div>
                <div className="mt-0.5 text-xs font-extrabold text-[var(--ink-primary)]">
                  {formatCurrency(planner.budget.expenses, user.currency)}
                </div>
              </div>
              <div className="rounded-xl bg-[var(--accent-butter)]/50 p-2">
                <div className="text-[10px] font-bold text-[var(--ink-secondary)]">
                  {t('dashboard.savedLabel')}
                </div>
                <div className="mt-0.5 text-xs font-extrabold text-[var(--ink-primary)]">
                  {formatCurrency(planner.budget.savings, user.currency)}
                </div>
              </div>
            </div>
          </StationeryCard>
        );
      }

      case 'quote':
        return (
          <StationeryCard
            key="quote"
            className="md:col-span-2 xl:col-span-3 bg-gradient-to-br from-[var(--bg-soft)] to-[var(--bg-paper)]"
          >
            <div className="flex items-start gap-3">
              {showDoodles && <FlowerDoodle size={28} className="shrink-0 mt-0.5" />}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                  {t('dashboard.quote')}
                </div>
                <p className="font-hand mt-1 text-2xl leading-snug text-[var(--ink-primary)]">
                  “{quote.text}”
                </p>
                <div className="mt-1.5 text-xs font-semibold text-[var(--ink-muted)]">
                  — {quote.author}
                </div>
              </div>
            </div>
          </StationeryCard>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Personalized Greeting Banner */}
      <div className="paper-card flex flex-col justify-between gap-4 bg-gradient-to-r from-[var(--bg-paper)] via-[var(--bg-soft)]/60 to-[var(--bg-soft-alt)]/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)] p-2 shadow-2xs shrink-0">
            <AvatarDoodle avatar={user.avatar} size={48} />
          </div>
          <div>
            <h1 className="font-hand text-3xl font-bold leading-tight text-[var(--ink-primary)] sm:text-4xl">
              {t(getGreetingKey())}, {user.displayName || 'Friend'}!
            </h1>
            <p className="mt-0.5 text-xs font-semibold text-[var(--ink-secondary)]">
              {now.toLocaleDateString(locale, { weekday: 'long' })} ·{' '}
              {formatUserDate(now, user.dateFormat)}
              {user.city || user.region ? ` · ${user.city || user.region}, ${user.country}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setCreateWidgetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white shadow-2xs transition hover:opacity-95"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t('dashboard.createWidget')}</span>
          </button>
          <button
            type="button"
            onClick={() => setWidgetMode(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] shadow-2xs transition hover:bg-[var(--bg-soft)]"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{t('dashboard.widgetMode')}</span>
          </button>
          <button
            type="button"
            onClick={() => setCustomizeOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] shadow-2xs transition hover:bg-[var(--bg-soft)]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{t('dashboard.personalize')}</span>
          </button>
        </div>
      </div>

      {/* Responsive Widget Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {customWidgets.map((cw) => renderCustomWidget(cw))}
        {visibleWidgets.map((id) => renderWidget(id))}
      </div>

      <CustomizeDashboardModal open={customizeOpen} onClose={() => setCustomizeOpen(false)} />
      <CreateWidgetModal open={createWidgetOpen} onClose={() => setCreateWidgetOpen(false)} />
    </div>
  );
};
