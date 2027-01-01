import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  Coins,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Sunrise,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../data/countries';
import { getQuoteForToday } from '../../data/quotes';
import { addDays, toLocalDateKey } from '../../utils/dateUtils';
import type {
  AvatarId,
  BrainDumpItem,
  BudgetTransaction,
  DailyTask,
  DashboardWidgetId,
  DateFormat,
  NoteItem,
  PriorityLevel,
} from '../../types';
import {
  AvatarDoodle,
  BreadDoodle,
  CloudDoodle,
  FlowerDoodle,
  HeartDoodle,
  KAWAII_AVATAR_OPTIONS,
  PlantDoodle,
  ShoppingBasketDoodle,
  StarDoodle,
  StrawberryDoodle,
  TeacupDoodle,
} from '../doodles/DoodleIcons';
import { StationeryCard } from '../ui/StationeryCard';
import { CustomizeDashboardModal } from './CustomizeDashboardModal';
import { DailyRitualCard } from './DailyRitualCard';
import { getDayPeriod, getDayPeriodLabel, TimeOfDayScene } from '../doodles/TimeOfDayScene';

async function compressProfilePhoto(file: File, size = 240): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported'));
          return;
        }
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function formatUserDate(date: Date, format: DateFormat): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  if (format === 'MM/DD/YYYY') return `${m}/${d}/${y}`;
  if (format === 'YYYY-MM-DD') return `${y}-${m}-${d}`;
  return `${d}/${m}/${y}`;
}

export const DashboardPage: React.FC = () => {
  const {
    user,
    language,
    locale,
    t,
    planner,
    setActiveSection,
    togglePriority,
    addPriority,
    toggleScheduleBlock,
    toggleHabitToday,
    toggleReminder,
    toggleGrocery,
    updatePlanner,
    updateProfile,
  } = useApp();

  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [avatarUploadError, setAvatarUploadError] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [showAllPriorities, setShowAllPriorities] = useState(false);
  const [newPriorityText, setNewPriorityText] = useState('');
  const [newPriorityLevel, setNewPriorityLevel] = useState<PriorityLevel>('medium');
  const [quickAddText, setQuickAddText] = useState('');
  const [quickToast, setQuickToast] = useState<string | null>(null);
  const [pendingExpense, setPendingExpense] = useState<{
    title: string;
    amount: number;
    raw: string;
  } | null>(null);

  const showQuickToast = (msg: string) => {
    setQuickToast(msg);
    window.setTimeout(() => setQuickToast(null), 3000);
  };

  const todayKey = toLocalDateKey(new Date());
  const tomorrowKey = addDays(todayKey, 1);

  const carryoverTasks = useMemo(
    () => (planner.dailyTasks ?? []).filter((t) => !t.completed && t.date < todayKey),
    [planner.dailyTasks, todayKey],
  );

  const movePriorityToTomorrow = (taskId: string, title: string, priority: PriorityLevel, category: string) => {
    const normTitle = title.trim().toLowerCase();
    updatePlanner((prev) => {
      const existingDaily = (prev.dailyTasks ?? []).find(
        (d) =>
          d.id === taskId ||
          (!d.completed && d.date === todayKey && d.title.trim().toLowerCase() === normTitle),
      );
      const nextDailyTasks = existingDaily
        ? (prev.dailyTasks ?? []).map((d) =>
            d.id === existingDaily.id ? { ...d, date: tomorrowKey } : d,
          )
        : [
            {
              id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              title,
              date: tomorrowKey,
              priority,
              category: category || 'General',
              completed: false,
              recurrence: 'none' as const,
            },
            ...(prev.dailyTasks ?? []),
          ];
      return {
        ...prev,
        priorities: (prev.priorities ?? []).filter((p) => p.id !== taskId),
        dailyTasks: nextDailyTasks,
      };
    });
    showQuickToast(
      language === 'id'
        ? 'Dipindahkan ke besok — istirahatlah dengan tenang.'
        : 'Moved to tomorrow — take it easy.',
    );
  };

  const moveCarryoverToTomorrow = () => {
    updatePlanner((prev) => ({
      ...prev,
      dailyTasks: (prev.dailyTasks ?? []).map((t) =>
        !t.completed && t.date < todayKey ? { ...t, date: tomorrowKey } : t,
      ),
    }));
    showQuickToast(
      language === 'id'
        ? 'Tugas kemarin dipindahkan ke besok dengan tenang.'
        : 'Yesterday’s tasks gently moved to tomorrow.',
    );
  };

  const parseQuickExpense = (raw: string): { title: string; amount: number } | null => {
    const match = raw.match(/(?:rp\.?\s*|\$\s*)?(\d+(?:[.,]\d{3})*(?:[.,]\d{1,2})?)\s*(rb|ribu|k|jt|juta)?\b/i);
    if (!match) return null;
    const numStr = match[1].replace(/\.(?=\d{3}\b)/g, '').replace(',', '.');
    let amount = parseFloat(numStr);
    if (Number.isNaN(amount) || amount <= 0) return null;
    const suffix = (match[2] ?? '').toLowerCase();
    if (suffix === 'rb' || suffix === 'ribu' || suffix === 'k') amount *= 1000;
    if (suffix === 'jt' || suffix === 'juta') amount *= 1000000;
    const title = raw.replace(match[0], '').replace(/\s+/g, ' ').trim() || (language === 'id' ? 'Pengeluaran cepat' : 'Quick expense');
    return { title, amount };
  };

  const addQuickTask = (title: string) => {
    const todayKey = toLocalDateKey(new Date());
    const newTask: DailyTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      date: todayKey,
      priority: 'medium',
      category: 'Quick Add',
      completed: false,
      recurrence: 'none',
    };
    updatePlanner((prev) => ({
      ...prev,
      dailyTasks: [newTask, ...(prev.dailyTasks ?? [])],
      priorities: [
        {
          id: newTask.id,
          title: newTask.title,
          priority: 'medium' as PriorityLevel,
          completed: false,
          category: 'Quick Add',
        },
        ...(prev.priorities ?? []),
      ].slice(0, 6),
    }));
    showQuickToast(language === 'id' ? 'Ditambahkan ke Rencana Harian!' : 'Added to Daily Planner!');
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickAddText.trim();
    if (!trimmed) return;
    setPendingExpense(null);

    const lower = trimmed.toLowerCase();
    if (lower.startsWith('ide:') || lower.startsWith('idea:')) {
      const content = trimmed.replace(/^(ide|idea):\s*/i, '').trim();
      if (!content) return;
      const newBrain: BrainDumpItem = {
        id: `bd-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        text: content,
        color: '#FDE8EE',
        favorite: false,
        movedToDaily: false,
        createdAt: new Date().toISOString(),
      };
      updatePlanner((prev) => ({
        ...prev,
        brainDumpItems: [newBrain, ...(prev.brainDumpItems ?? [])],
      }));
      setQuickAddText('');
      showQuickToast(language === 'id' ? 'Ditambahkan ke Brain Dump!' : 'Added to Brain Dump!');
      return;
    }

    if (lower.startsWith('catatan:') || lower.startsWith('note:')) {
      const content = trimmed.replace(/^(catatan|note):\s*/i, '').trim();
      if (!content) return;
      const newNote: NoteItem = {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title: content.slice(0, 48),
        content,
        category: 'Quick Notes',
        pinned: false,
        date: toLocalDateKey(new Date()),
        updatedAt: new Date().toISOString(),
      };
      updatePlanner((prev) => ({
        ...prev,
        notesList: [newNote, ...(prev.notesList ?? [])],
      }));
      setQuickAddText('');
      showQuickToast(language === 'id' ? 'Tersimpan ke Catatan!' : 'Saved to Notes!');
      return;
    }

    const expenseMatch = parseQuickExpense(trimmed);
    if (expenseMatch) {
      setPendingExpense({ ...expenseMatch, raw: trimmed });
      return;
    }

    addQuickTask(trimmed);
    setQuickAddText('');
  };

  const confirmQuickExpense = () => {
    if (!pendingExpense) return;
    const todayKey = toLocalDateKey(new Date());
    const tx: BudgetTransaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: pendingExpense.title,
      amount: pendingExpense.amount,
      type: 'expense',
      category: 'Quick Add',
      date: todayKey,
    };
    updatePlanner((prev) => ({
      ...prev,
      budgetTransactions: [tx, ...(prev.budgetTransactions ?? [])],
      budget: {
        ...prev.budget,
        expenses: (prev.budget.expenses ?? 0) + pendingExpense.amount,
      },
    }));
    setPendingExpense(null);
    setQuickAddText('');
    showQuickToast(language === 'id' ? 'Tersimpan ke Catatan Keuangan!' : 'Saved to Budget Tracker!');
  };

  const quote = useMemo(() => getQuoteForToday(language), [language]);
  const now = useMemo(() => new Date(), []);

  if (!user) return null;

  const showDoodles =
    user.showDoodles &&
    user.theme !== 'minimal-mono' &&
    user.theme !== 'burgundy-rose' &&
    user.theme !== 'cloud-blue';
  const visibleWidgets = user.dashboardPreferences.widgetOrder.filter(
    (id) => !user.dashboardPreferences.hiddenWidgets.includes(id),
  );

  // Mini Calendar Grid
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset =
    user.firstDayOfWeek === 'monday' ? (firstDayOfMonth + 6) % 7 : firstDayOfMonth;
  const dayHeaders =
    language === 'id'
      ? user.firstDayOfWeek === 'monday'
        ? ['S', 'S', 'R', 'K', 'J', 'S', 'M']
        : ['M', 'S', 'S', 'R', 'K', 'J', 'S']
      : user.firstDayOfWeek === 'monday'
        ? ['M', 'T', 'W', 'T', 'F', 'S', 'S']
        : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const handleAddPriority = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPriorityText.trim()) return;
    addPriority(newPriorityText, newPriorityLevel);
    setNewPriorityText('');
  };

  const groceryTotal = planner.groceries.reduce((sum, item) => sum + item.estimatedPrice, 0);
  const groceryRemaining = planner.groceries.filter((g) => !g.purchased).length;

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

      case 'priorities': {
        const isId = language === 'id';
        const top3 = planner.priorities.slice(0, 3);
        const extraPriorities = planner.priorities.slice(3);
        const displayedPriorities = showAllPriorities ? planner.priorities : top3;
        const top3Done = top3.filter((p) => p.completed).length;

        return (
          <StationeryCard key="priorities" washi washiColor="var(--accent-primary-soft)">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {showDoodles && <StarDoodle size={24} />}
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                      {isId ? 'Top 3 Hari Ini' : 'Top 3 Today'}
                    </h2>
                    <span className="rounded-full bg-[var(--bg-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-primary)]">
                      {top3Done}/{Math.min(3, planner.priorities.length || 3)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {isId
                      ? 'Fokus 3 hal terpenting dulu — sisanya bisa menyusul pelan.'
                      : 'Focus on 3 key things first — the rest can wait gently.'}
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

            <form onSubmit={handleAddPriority} className="mb-3 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newPriorityText}
                onChange={(e) => setNewPriorityText(e.target.value)}
                placeholder={t('dashboard.addPriorityPlaceholder')}
                className="min-w-[175px] flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
              />
              <select
                value={newPriorityLevel}
                onChange={(e) => setNewPriorityLevel(e.target.value as PriorityLevel)}
                aria-label={isId ? 'Tingkat prioritas' : 'Priority level'}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1.5 text-xs font-semibold text-[var(--ink-secondary)]"
              >
                <option value="high">{isId ? 'Utama' : 'Focus'}</option>
                <option value="medium">{isId ? 'Sedang' : 'Med'}</option>
                <option value="low">{isId ? 'Santai' : 'Light'}</option>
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
              {displayedPriorities.map((task, idx) => (
                <div
                  key={task.id}
                  className="flex items-center gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 transition hover:bg-[var(--bg-soft)]/60"
                >
                  <button
                    type="button"
                    onClick={() => togglePriority(task.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-extrabold ${
                        task.completed
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                          : idx < 3
                            ? 'border-[var(--accent-primary)]/50 bg-[var(--bg-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-dashed)] bg-white text-[var(--ink-muted)]'
                      }`}
                    >
                      {task.completed ? <Check className="h-3 w-3" /> : idx + 1}
                    </span>
                    <span
                      className={`flex-1 line-clamp-2 text-xs font-semibold leading-snug ${
                        task.completed
                          ? 'line-through text-[var(--ink-muted)]'
                          : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {task.title}
                    </span>
                  </button>

                  {!task.completed && (
                    <button
                      type="button"
                      onClick={() => movePriorityToTomorrow(task.id, task.title, task.priority, task.category)}
                      title={isId ? 'Pindahkan ke Besok' : 'Move to Tomorrow'}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1 text-[10px] font-bold text-[var(--ink-secondary)] transition hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                    >
                      <Sunrise className="h-3 w-3 text-[var(--accent-primary)]" />
                      <span>{isId ? 'Besok' : 'Tomorrow'}</span>
                    </button>
                  )}

                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      task.priority === 'high'
                        ? 'bg-[var(--bg-soft)] text-[var(--accent-primary)] border border-[var(--border-paper)]'
                        : task.priority === 'medium'
                          ? 'bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                    }`}
                  >
                    {task.priority === 'high'
                      ? isId
                        ? 'Utama'
                        : 'Focus'
                      : task.priority === 'medium'
                        ? isId
                          ? 'Sedang'
                          : 'Med'
                        : isId
                          ? 'Santai'
                          : 'Light'}
                  </span>
                </div>
              ))}
            </div>

            {extraPriorities.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAllPriorities((s) => !s)}
                className="mt-2.5 w-full rounded-xl border border-dashed border-[var(--border-dashed)] py-1.5 text-[11px] font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]/50"
              >
                {showAllPriorities
                  ? isId
                    ? 'Tampilkan Top 3 Saja'
                    : 'Show Top 3 Only'
                  : isId
                    ? `Lihat ${extraPriorities.length} tugas lainnya`
                    : `Show ${extraPriorities.length} more tasks`}
              </button>
            )}

            {carryoverTasks.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-soft)]/50 px-3 py-2 text-[11px]">
                <span className="font-semibold text-[var(--ink-secondary)]">
                  {isId
                    ? `${carryoverTasks.length} tugas dari hari sebelumnya belum selesai — tidak apa-apa.`
                    : `${carryoverTasks.length} earlier task(s) still waiting — no rush.`}
                </span>
                <button
                  type="button"
                  onClick={moveCarryoverToTomorrow}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-card)] px-2.5 py-1 text-[10px] font-bold text-[var(--accent-primary)] shadow-2xs hover:bg-[var(--bg-paper)]"
                >
                  <Sunrise className="h-3 w-3" />
                  <span>{isId ? 'Pindahkan ke Besok' : 'Move to Tomorrow'}</span>
                </button>
              </div>
            )}
          </StationeryCard>
        );
      }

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
                    {habit.streak}{language === 'id' ? ' ' : 'd '}
                    {t('dashboard.streak')}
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
                      {(language === 'id'
                        ? rem.dateTime
                            .replace(/^Today\b/, 'Hari ini')
                            .replace(/^Tomorrow\b/, 'Besok')
                        : rem.dateTime)}{' '}
                      ·{' '}
                      {rem.source === 'Daily Planner'
                        ? t('nav.daily')
                        : rem.source === 'Calendar'
                          ? t('nav.calendar')
                          : rem.source === 'Goals'
                            ? t('nav.goals')
                            : rem.source === 'Habits' || rem.source === 'Habit Tracker'
                              ? t('nav.habits')
                              : rem.source === 'Meal Planner'
                                ? t('nav.meals')
                                : rem.source === 'Grocery List'
                                  ? t('nav.groceries')
                                  : rem.source === 'Budget Tracker'
                                    ? t('nav.budget')
                                    : rem.source}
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
                    {language === 'id'
                      ? meal.category === 'Breakfast'
                        ? 'Sarapan'
                        : meal.category === 'Lunch'
                          ? 'Makan Siang'
                          : meal.category === 'Dinner'
                            ? 'Makan Malam'
                            : 'Camilan'
                      : meal.category}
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
      <div className="paper-card relative flex flex-col justify-between gap-4 overflow-hidden bg-gradient-to-r from-[var(--bg-paper)] via-[var(--bg-soft)]/60 to-[var(--bg-soft-alt)]/70 p-5 sm:flex-row sm:items-center">
        {user.showDoodles !== false && (
          <>
            <TimeOfDayScene
              period={getDayPeriod(now.getHours())}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--bg-card)]/90 via-[var(--bg-card)]/65 to-transparent" />
          </>
        )}

        <div className="relative z-10 flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => {
              setAvatarUploadError(null);
              setAvatarModalOpen(true);
            }}
            title={language === 'id' ? 'Ubah foto profil atau karakter' : 'Change profile photo or character'}
            aria-label={language === 'id' ? 'Ubah foto profil atau karakter' : 'Change profile photo or character'}
            className="group relative rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/95 p-1.5 shadow-2xs shrink-0 transition hover:scale-105 hover:border-[var(--accent-primary)]"
          >
            {user.avatarPhotoDataUrl ? (
              <img
                src={user.avatarPhotoDataUrl}
                alt={user.displayName || 'Profile'}
                className="h-12 w-12 rounded-xl object-cover"
              />
            ) : (user.theme === 'minimal-mono' ||
                user.theme === 'burgundy-rose' ||
                user.theme === 'cloud-blue') &&
              !user.avatar.startsWith('chibi-') ? (
              <div
                className={`flex h-12 w-12 items-center justify-center ${
                  user.theme === 'burgundy-rose'
                    ? 'text-[#7B1E3A]'
                    : user.theme === 'cloud-blue'
                      ? 'text-[#4A80A8]'
                      : 'text-[var(--ink-primary)]'
                }`}
              >
                <BookOpen size={24} strokeWidth={1.6} />
              </div>
            ) : (
              <AvatarDoodle avatar={user.avatar} size={48} />
            )}
            <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border-paper)] bg-[var(--accent-primary)] text-white shadow-xs transition group-hover:scale-110">
              <Camera className="h-2.5 w-2.5" />
            </span>
          </button>
          <div>
            <h1 className="font-hand pr-1.5 text-3xl font-bold leading-tight text-[var(--ink-primary)] sm:text-4xl">
              {getDayPeriodLabel(getDayPeriod(now.getHours()), language === 'id')},{' '}
              {user.displayName || 'Friend'}!
            </h1>
            <p className="mt-0.5 text-xs font-semibold text-[var(--ink-secondary)]">
              {now.toLocaleDateString(locale, { weekday: 'long' })} ·{' '}
              {formatUserDate(now, user.dateFormat)}
              {user.city || user.region ? ` · ${user.city || user.region}, ${user.country}` : ''}
            </p>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setCustomizeOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)]/95 px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] shadow-2xs backdrop-blur-xs transition hover:bg-[var(--bg-soft)]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{t('dashboard.personalize')}</span>
          </button>
        </div>
      </div>

      {/* Quick-Add Bar ("Just Type It") */}
      <div className="paper-card p-3.5 sm:p-4">
        <form onSubmit={handleQuickAddSubmit} className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Sparkles className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--accent-primary)]" />
            <input
              type="text"
              value={quickAddText}
              onChange={(e) => {
                setQuickAddText(e.target.value);
                if (pendingExpense) setPendingExpense(null);
              }}
              placeholder={
                language === 'id'
                  ? 'Ketik cepat: "beli kopi 25rb", "ide: tema jurnal", "catatan: ...", atau tugas hari ini...'
                  : 'Just type it: "coffee 5", "ide: new layout", "note: ...", or a task for today...'
              }
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] py-2.5 pr-4 pl-10 text-sm text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent-primary)]"
            />
          </div>
          <button
            type="submit"
            disabled={!quickAddText.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{language === 'id' ? 'Catat Cepat' : 'Just Type It'}</span>
          </button>
        </form>

        {pendingExpense && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-soft)]/60 px-3 py-2 text-xs">
            <Coins className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
            <span className="font-semibold text-[var(--ink-primary)]">
              {pendingExpense.title} · {formatCurrency(pendingExpense.amount, user.currency)}
            </span>
            <button
              type="button"
              onClick={confirmQuickExpense}
              className="rounded-full bg-[var(--accent-primary)] px-3 py-1 text-[11px] font-bold text-white shadow-2xs hover:opacity-95"
            >
              {language === 'id' ? 'Masukkan ke Pengeluaran' : 'Add to Expenses'}
            </button>
            <button
              type="button"
              onClick={() => {
                addQuickTask(pendingExpense.raw);
                setPendingExpense(null);
                setQuickAddText('');
              }}
              className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1 text-[11px] font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-paper)]"
            >
              {language === 'id' ? 'Jadikan Tugas' : 'Add as Task'}
            </button>
          </div>
        )}

        {quickToast && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <Check className="h-3.5 w-3.5" />
            <span>{quickToast}</span>
          </div>
        )}
      </div>

      {/* Gentle Daily Rituals (Pagi 3 Menit & Reset Malam) */}
      <DailyRitualCard />

      {/* Responsive Widget Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleWidgets.map((id) => renderWidget(id))}
      </div>

      <CustomizeDashboardModal open={customizeOpen} onClose={() => setCustomizeOpen(false)} />

      {/* Profile Photo & Kawaii Chibi Character Picker Modal */}
      {avatarModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setAvatarModalOpen(false)}
        >
          <div
            className="paper-card max-h-[88vh] w-full max-w-md overflow-y-auto p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-hand text-2xl font-bold leading-none text-[var(--ink-primary)]">
                  {language === 'id' ? 'Foto Profil & Karakter' : 'Profile Photo & Character'}
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  {language === 'id'
                    ? 'Unggah fotomu sendiri atau pilih karakter Kawaii chibi.'
                    : 'Upload your own photo or pick a cute Kawaii chibi character.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAvatarModalOpen(false)}
                aria-label={language === 'id' ? 'Tutup' : 'Close'}
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Current Preview + Upload Photo */}
            <div className="mb-4 flex flex-wrap items-center gap-3.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3.5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]">
                {user.avatarPhotoDataUrl ? (
                  <img
                    src={user.avatarPhotoDataUrl}
                    alt={user.displayName || 'Profile'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <AvatarDoodle avatar={user.avatar} size={52} />
                )}
              </div>
              <div className="flex flex-1 flex-wrap gap-2">
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:opacity-95">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{language === 'id' ? 'Unggah Foto' : 'Upload Photo'}</span>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setAvatarUploadError(null);
                      try {
                        const dataUrl = await compressProfilePhoto(file, 240);
                        await updateProfile({ avatarPhotoDataUrl: dataUrl });
                      } catch {
                        setAvatarUploadError(
                          language === 'id'
                            ? 'Gagal memproses foto. Pilih gambar lain.'
                            : 'Could not process image. Please try another.',
                        );
                      } finally {
                        if (avatarInputRef.current) avatarInputRef.current.value = '';
                      }
                    }}
                  />
                </label>

                {user.avatarPhotoDataUrl && (
                  <button
                    type="button"
                    onClick={() => void updateProfile({ avatarPhotoDataUrl: undefined })}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{language === 'id' ? 'Hapus Foto' : 'Remove Photo'}</span>
                  </button>
                )}
              </div>
              {avatarUploadError && (
                <p className="w-full text-xs font-semibold text-rose-600">{avatarUploadError}</p>
              )}
            </div>

            {/* Kawaii Chibi & Stationery Characters */}
            <div>
              <div className="mb-2 text-xs font-bold text-[var(--ink-secondary)]">
                {language === 'id' ? 'Pilih Karakter Kawaii Chibi' : 'Choose Kawaii Chibi Character'}
              </div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {KAWAII_AVATAR_OPTIONS.map((item) => {
                  const isSelected = !user.avatarPhotoDataUrl && user.avatar === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        void updateProfile({ avatar: item.id as AvatarId, avatarPhotoDataUrl: undefined });
                      }}
                      className={`flex flex-col items-center gap-1 rounded-2xl border p-2 text-center transition ${
                        isSelected
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)] ring-2 ring-[var(--accent-primary)]/30'
                          : 'border-[var(--border-paper)] bg-[var(--bg-paper)] hover:bg-[var(--bg-soft)]/60'
                      }`}
                    >
                      <AvatarDoodle avatar={item.id} size={42} />
                      <span className="w-full truncate text-[10px] font-bold text-[var(--ink-primary)]">
                        {language === 'id' ? item.labelId : item.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
