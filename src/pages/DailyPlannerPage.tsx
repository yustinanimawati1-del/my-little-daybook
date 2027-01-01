import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Edit3,
  Plus,
  Repeat,
  Sunrise,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { DailyJournalEntry, DailyTask, DailyTimeBlock, PriorityLevel } from '../types';
import {
  addDays,
  formatDateByPreference,
  occursOnDate,
  parseLocalDateKey,
  toLocalDateKey,
} from '../utils/dateUtils';
import {
  FlowerDoodle,
  HeartDoodle,
  NotebookDoodle,
  StarDoodle,
  TeacupDoodle,
} from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';

const BLOCK_COLORS = ['#FBE6A2', '#F7B7C8', '#BFE3D8', '#D7CEF2', '#CFE7F8'];

export const DailyPlannerPage: React.FC = () => {
  const { user, language, locale, t, planner, updatePlanner } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);
  const [selectedDate, setSelectedDate] = useState<string>(() => toLocalDateKey(new Date()));

  // Time block form state
  const [blockFormOpen, setBlockFormOpen] = useState(false);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [blockStart, setBlockStart] = useState('09:00');
  const [blockEnd, setBlockEnd] = useState('10:00');
  const [blockTitle, setBlockTitle] = useState('');
  const [blockCategory, setBlockCategory] = useState('Focus');
  const [blockColor, setBlockColor] = useState(BLOCK_COLORS[0]);

  // Task form state
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<PriorityLevel>('medium');
  const [taskCategory, setTaskCategory] = useState('Personal');
  const [taskRecurrence, setTaskRecurrence] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none');
  const [taskReminder, setTaskReminder] = useState('');
  const [taskNotes, setTaskNotes] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | PriorityLevel>('all');

  if (!user) return null;

  const showDoodles = user.showDoodles && user.theme !== 'minimal-mono' && user.theme !== 'burgundy-rose' && user.theme !== 'cloud-blue';
  const timeBlocks = useMemo(
    () =>
      (planner.dailyTimeBlocks ?? [])
        .filter((b) => b.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [planner.dailyTimeBlocks, selectedDate],
  );

  const tasks = useMemo(() => {
    const list = (planner.dailyTasks ?? []).filter((t) =>
      occursOnDate(t.date, selectedDate, t.recurrence),
    );
    const filtered =
      priorityFilter === 'all' ? list : list.filter((t) => t.priority === priorityFilter);
    const rank: Record<PriorityLevel, number> = { high: 0, medium: 1, low: 2 };
    return [...filtered].sort((a, b) => rank[a.priority] - rank[b.priority]);
  }, [planner.dailyTasks, selectedDate, priorityFilter]);

  const journal: DailyJournalEntry = planner.dailyJournals?.[selectedDate] ?? {
    date: selectedDate,
    notes: '',
    highlights: '',
    gratitude: '',
    reflection: '',
  };

  const selectedDateObj = parseLocalDateKey(selectedDate);
  const weekdayLabel = selectedDateObj.toLocaleDateString(locale, { weekday: 'long' });

  // Time Block CRUD
  const openNewBlock = () => {
    setEditingBlockId(null);
    setBlockStart('09:00');
    setBlockEnd('10:00');
    setBlockTitle('');
    setBlockCategory('Focus');
    setBlockColor(BLOCK_COLORS[1]);
    setBlockFormOpen(true);
  };

  const openEditBlock = (block: DailyTimeBlock) => {
    setEditingBlockId(block.id);
    setBlockStart(block.startTime);
    setBlockEnd(block.endTime);
    setBlockTitle(block.title);
    setBlockCategory(block.category);
    setBlockColor(block.color);
    setBlockFormOpen(true);
  };

  const saveBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTitle.trim()) return;
    updatePlanner((prev) => {
      const current = prev.dailyTimeBlocks ?? [];
      if (editingBlockId) {
        return {
          ...prev,
          dailyTimeBlocks: current.map((b) =>
            b.id === editingBlockId
              ? {
                  ...b,
                  startTime: blockStart,
                  endTime: blockEnd,
                  title: blockTitle.trim(),
                  category: blockCategory.trim() || 'General',
                  color: blockColor,
                }
              : b,
          ),
        };
      }
      const nextBlock: DailyTimeBlock = {
        id: `dtb-${Date.now()}`,
        date: selectedDate,
        startTime: blockStart,
        endTime: blockEnd,
        title: blockTitle.trim(),
        category: blockCategory.trim() || 'General',
        color: blockColor,
        completed: false,
      };
      return { ...prev, dailyTimeBlocks: [...current, nextBlock] };
    });
    setBlockFormOpen(false);
  };

  const toggleBlock = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      dailyTimeBlocks: (prev.dailyTimeBlocks ?? []).map((b) =>
        b.id === id ? { ...b, completed: !b.completed } : b,
      ),
    }));
  };

  const deleteBlock = (id: string) => {
    if (!window.confirm('Remove this time block?')) return;
    updatePlanner((prev) => ({
      ...prev,
      dailyTimeBlocks: (prev.dailyTimeBlocks ?? []).filter((b) => b.id !== id),
    }));
  };

  // Task CRUD
  const openNewTask = () => {
    setEditingTaskId(null);
    setTaskTitle('');
    setTaskPriority('medium');
    setTaskCategory('Personal');
    setTaskRecurrence('none');
    setTaskReminder('');
    setTaskNotes('');
    setTaskFormOpen(true);
  };

  const openEditTask = (task: DailyTask) => {
    setEditingTaskId(task.id);
    setTaskTitle(task.title);
    setTaskPriority(task.priority);
    setTaskCategory(task.category);
    setTaskRecurrence(task.recurrence);
    setTaskReminder(task.reminderTime ?? '');
    setTaskNotes(task.notes ?? '');
    setTaskFormOpen(true);
  };

  const saveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    updatePlanner((prev) => {
      const current = prev.dailyTasks ?? [];
      if (editingTaskId) {
        return {
          ...prev,
          dailyTasks: current.map((t) =>
            t.id === editingTaskId
              ? {
                  ...t,
                  title: taskTitle.trim(),
                  priority: taskPriority,
                  category: taskCategory.trim() || 'Personal',
                  recurrence: taskRecurrence,
                  reminderTime: taskReminder || undefined,
                  notes: taskNotes.trim() || undefined,
                }
              : t,
          ),
        };
      }
      const nextTask: DailyTask = {
        id: `dt-${Date.now()}`,
        date: selectedDate,
        title: taskTitle.trim(),
        priority: taskPriority,
        completed: false,
        category: taskCategory.trim() || 'Personal',
        recurrence: taskRecurrence,
        reminderTime: taskReminder || undefined,
        notes: taskNotes.trim() || undefined,
      };
      return { ...prev, dailyTasks: [nextTask, ...current] };
    });
    setTaskFormOpen(false);
  };

  const toggleTask = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      dailyTasks: (prev.dailyTasks ?? []).map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t,
      ),
    }));
  };

  const duplicateTask = (task: DailyTask) => {
    updatePlanner((prev) => ({
      ...prev,
      dailyTasks: [
        {
          ...task,
          id: `dt-${Date.now()}`,
          date: selectedDate,
          title: `${task.title} (copy)`,
          completed: false,
        },
        ...(prev.dailyTasks ?? []),
      ],
    }));
  };

  const deleteTask = (id: string) => {
    if (!window.confirm('Delete this task?')) return;
    updatePlanner((prev) => ({
      ...prev,
      dailyTasks: (prev.dailyTasks ?? []).filter((t) => t.id !== id),
    }));
  };

  const moveTaskToTomorrow = (task: DailyTask) => {
    const todayStr = toLocalDateKey(new Date());
    const nextDate = task.date < todayStr ? addDays(todayStr, 1) : addDays(task.date, 1);
    updatePlanner((prev) => ({
      ...prev,
      dailyTasks: (prev.dailyTasks ?? []).map((t) => (t.id === task.id ? { ...t, date: nextDate } : t)),
      priorities: (prev.priorities ?? []).filter((p) => p.id !== task.id),
    }));
  };

  const updateJournalField = (
    field: 'notes' | 'highlights' | 'gratitude' | 'reflection',
    value: string,
  ) => {
    updatePlanner((prev) => ({
      ...prev,
      dailyJournals: {
        ...(prev.dailyJournals ?? {}),
        [selectedDate]: {
          ...journal,
          [field]: value,
        },
      },
    }));
  };

  return (
    <div className="space-y-5">
      {/* Header & Date Switcher */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          {showDoodles && <NotebookDoodle size={40} className="shrink-0" />}
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {t('daily.title')}
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {weekdayLabel} · {formatDateByPreference(selectedDate, user.dateFormat)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            aria-label="Previous day"
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            aria-label="Select date"
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)]"
          />
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            aria-label="Next day"
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate(toLocalDateKey(new Date()))}
            className="rounded-xl bg-[var(--accent-primary-soft)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:opacity-90"
          >
            {t('common.today')}
          </button>
        </div>
      </div>

      {/* Main 2-column Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left: Time Blocking Schedule */}
        <StationeryCard washi washiColor="var(--accent-butter)">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {showDoodles && <TeacupDoodle size={26} />}
              <div>
                <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                  {t('daily.scheduleTitle')}
                </h2>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  {t('daily.scheduleSub')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openNewBlock}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-95"
            >
              <Plus className="h-3.5 w-3.5" /> {t('daily.addBlock')}
            </button>
          </div>

          {blockFormOpen && (
            <form
              onSubmit={saveBlock}
              className="mb-4 space-y-3 rounded-2xl border border-[var(--border-dashed)] bg-[var(--bg-paper)] p-3.5"
            >
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Start', 'Mulai')}
                  </label>
                  <input
                    type="time"
                    required
                    value={blockStart}
                    onChange={(e) => setBlockStart(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('End', 'Selesai')}
                  </label>
                  <input
                    type="time"
                    required
                    value={blockEnd}
                    onChange={(e) => setBlockEnd(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
              <input
                type="text"
                required
                value={blockTitle}
                onChange={(e) => setBlockTitle(e.target.value)}
                placeholder={tx('What are you focusing on?', 'Apa yang menjadi fokusmu?')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-white px-3 py-2 text-xs"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  value={blockCategory}
                  onChange={(e) => setBlockCategory(e.target.value)}
                  placeholder={tx('Category', 'Kategori')}
                  className="w-28 rounded-xl border border-[var(--border-paper)] bg-white px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center gap-1.5">
                  {BLOCK_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setBlockColor(c)}
                      aria-label={`Select color ${c}`}
                      className={`h-5 w-5 rounded-full border ${
                        blockColor === c ? 'ring-2 ring-[var(--accent-primary)]' : 'border-black/15'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBlockFormOpen(false)}
                  className="rounded-xl border border-[var(--border-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-secondary)]"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  {editingBlockId ? tx('Update', 'Perbarui') : tx('Save Block', 'Simpan Blok')}
                </button>
              </div>
            </form>
          )}

          {timeBlocks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-6 text-center text-xs text-[var(--ink-muted)]">
              {tx(
                'No time blocks scheduled for this day yet. Add one above to map out your rhythm.',
                'Belum ada blok waktu untuk hari ini. Tambahkan di atas untuk mengatur ritme harimu.',
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {timeBlocks.map((block) => (
                <div
                  key={block.id}
                  className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleBlock(block.id)}
                    aria-label="Toggle time block complete"
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      block.completed
                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                        : 'border-[var(--border-dashed)] bg-white'
                    }`}
                  >
                    {block.completed && <Check className="h-3 w-3" />}
                  </button>
                  <span
                    className="h-7 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: block.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-bold ${
                        block.completed
                          ? 'line-through text-[var(--ink-muted)]'
                          : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {block.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {block.startTime}–{block.endTime}
                      </span>
                      <span className="rounded-full bg-[var(--bg-soft)] px-2 py-0.5 text-[10px] font-semibold">
                        {block.category}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditBlock(block)}
                      aria-label="Edit block"
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--ink-primary)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBlock(block.id)}
                      aria-label="Delete block"
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </StationeryCard>

        {/* Right: To-Do List & Priorities */}
        <StationeryCard washi washiColor="var(--accent-primary-soft)">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {showDoodles && <StarDoodle size={24} />}
              <div>
                <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                  {tx('To-Do List & Priorities', 'Daftar Tugas & Prioritas')}
                </h2>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  {tasks.filter((item) => item.completed).length} {tx('of', 'dari')} {tasks.length}{' '}
                  {tx('completed', 'selesai')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openNewTask}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-95"
            >
              <Plus className="h-3.5 w-3.5" /> {t('daily.addTask')}
            </button>
          </div>

          {/* Priority Filter */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(['all', 'high', 'medium', 'low'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setPriorityFilter(level)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                  priorityFilter === level
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                }`}
              >
                {level === 'all'
                  ? tx('All', 'Semua')
                  : level === 'high'
                    ? tx('High', 'Tinggi')
                    : level === 'medium'
                      ? tx('Medium', 'Sedang')
                      : tx('Low', 'Rendah')}
              </button>
            ))}
          </div>

          {taskFormOpen && (
            <form
              onSubmit={saveTask}
              className="mb-4 space-y-2.5 rounded-2xl border border-[var(--border-dashed)] bg-[var(--bg-paper)] p-3.5"
            >
              <input
                type="text"
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder={tx('Task title...', 'Judul tugas...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-white px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as PriorityLevel)}
                  aria-label="Priority"
                  className="rounded-xl border border-[var(--border-paper)] bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="high">{tx('High', 'Tinggi')}</option>
                  <option value="medium">{tx('Medium', 'Sedang')}</option>
                  <option value="low">{tx('Low', 'Rendah')}</option>
                </select>
                <input
                  type="text"
                  value={taskCategory}
                  onChange={(e) => setTaskCategory(e.target.value)}
                  placeholder={tx('Category', 'Kategori')}
                  className="rounded-xl border border-[var(--border-paper)] bg-white px-2.5 py-1.5 text-xs"
                />
                <select
                  value={taskRecurrence}
                  onChange={(e) =>
                    setTaskRecurrence(
                      e.target.value as 'none' | 'daily' | 'weekly' | 'monthly',
                    )
                  }
                  aria-label="Recurrence"
                  className="rounded-xl border border-[var(--border-paper)] bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="none">{tx('One-time', 'Sekali')}</option>
                  <option value="daily">{tx('Daily', 'Harian')}</option>
                  <option value="weekly">{tx('Weekly', 'Mingguan')}</option>
                  <option value="monthly">{tx('Monthly', 'Bulanan')}</option>
                </select>
                <input
                  type="time"
                  value={taskReminder}
                  onChange={(e) => setTaskReminder(e.target.value)}
                  aria-label="Reminder time"
                  className="rounded-xl border border-[var(--border-paper)] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <input
                type="text"
                value={taskNotes}
                onChange={(e) => setTaskNotes(e.target.value)}
                placeholder={tx('Optional note...', 'Catatan opsional...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-white px-3 py-1.5 text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTaskFormOpen(false)}
                  className="rounded-xl border border-[var(--border-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-secondary)]"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  {editingTaskId ? tx('Update Task', 'Perbarui Tugas') : tx('Save Task', 'Simpan Tugas')}
                </button>
              </div>
            </form>
          )}

          {tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-6 text-center text-xs text-[var(--ink-muted)]">
              {tx(
                'No tasks matching this view. Add a gentle task when you’re ready.',
                'Belum ada tugas di tampilan ini. Tambahkan tugas saat kamu siap.',
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label="Toggle task complete"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      task.completed
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                        : 'border-[var(--border-dashed)] bg-white'
                    }`}
                  >
                    {task.completed && <Check className="h-3 w-3" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-xs font-bold ${
                          task.completed
                            ? 'line-through text-[var(--ink-muted)]'
                            : 'text-[var(--ink-primary)]'
                        }`}
                      >
                        {task.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          task.priority === 'high'
                            ? 'border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]'
                            : task.priority === 'medium'
                              ? 'bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                        }`}
                      >
                        {task.priority === 'high'
                          ? tx('Focus', 'Utama')
                          : task.priority === 'medium'
                            ? tx('Med', 'Sedang')
                            : tx('Light', 'Santai')}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
                      <span className="rounded-full bg-[var(--bg-soft)] px-2 py-0.5 text-[10px] font-semibold">
                        {task.category}
                      </span>
                      {task.recurrence !== 'none' && (
                        <span className="inline-flex items-center gap-1">
                          <Repeat className="h-3 w-3" />{' '}
                          {task.recurrence === 'daily'
                            ? tx('Daily', 'Harian')
                            : task.recurrence === 'weekly'
                              ? tx('Weekly', 'Mingguan')
                              : tx('Monthly', 'Bulanan')}
                        </span>
                      )}
                      {task.reminderTime && (
                        <span className="inline-flex items-center gap-1">
                          <Bell className="h-3 w-3" /> {task.reminderTime}
                        </span>
                      )}
                    </div>
                    {task.notes && (
                      <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{task.notes}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {!task.completed && (
                      <button
                        type="button"
                        onClick={() => moveTaskToTomorrow(task)}
                        title={tx('Move to Tomorrow', 'Pindahkan ke Besok')}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1 text-[10px] font-bold text-[var(--ink-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                      >
                        <Sunrise className="h-3 w-3 text-[var(--accent-primary)]" />
                        <span className="hidden sm:inline">{tx('Tomorrow', 'Besok')}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => duplicateTask(task)}
                      title={tx('Duplicate task', 'Duplikat tugas')}
                      aria-label="Duplicate task"
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--ink-primary)]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditTask(task)}
                      title={tx('Edit task', 'Edit tugas')}
                      aria-label="Edit task"
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--ink-primary)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      title={tx('Delete task', 'Hapus tugas')}
                      aria-label="Delete task"
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </StationeryCard>
      </div>

      {/* Daily Journal Sections */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <StationeryCard>
          <div className="mb-2 flex items-center gap-2">
            {showDoodles && <FlowerDoodle size={20} />}
            <h3 className="font-round text-sm font-bold text-[var(--ink-primary)]">
              {t('daily.highlights')}
            </h3>
          </div>
          <textarea
            rows={3}
            value={journal.highlights}
            onChange={(e) => updateJournalField('highlights', e.target.value)}
            placeholder={tx('What made today feel special?', 'Apa yang membuat hari ini terasa spesial?')}
            className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
        </StationeryCard>

        <StationeryCard>
          <div className="mb-2 flex items-center gap-2">
            {showDoodles && <HeartDoodle size={20} />}
            <h3 className="font-round text-sm font-bold text-[var(--ink-primary)]">
              {t('daily.gratitude')}
            </h3>
          </div>
          <textarea
            rows={3}
            value={journal.gratitude}
            onChange={(e) => updateJournalField('gratitude', e.target.value)}
            placeholder={tx(
              'Three small things you’re thankful for today...',
              'Tiga hal kecil yang kamu syukuri hari ini...',
            )}
            className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
        </StationeryCard>

        <StationeryCard>
          <h3 className="font-round mb-2 text-sm font-bold text-[var(--ink-primary)]">
            {t('daily.notes')}
          </h3>
          <textarea
            rows={3}
            value={journal.notes}
            onChange={(e) => updateJournalField('notes', e.target.value)}
            placeholder={tx('Jot down thoughts, errands, or reminders...', 'Tulis pikiran, urusan, atau pengingat...')}
            className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
        </StationeryCard>

        <StationeryCard>
          <h3 className="font-round mb-2 text-sm font-bold text-[var(--ink-primary)]">
            {t('daily.reflection')}
          </h3>
          <textarea
            rows={3}
            value={journal.reflection}
            onChange={(e) => updateJournalField('reflection', e.target.value)}
            placeholder={tx(
              'How did today feel? What would you like for tomorrow?',
              'Bagaimana perasaanmu hari ini? Apa harapanmu untuk esok?',
            )}
            className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
        </StationeryCard>
      </div>
    </div>
  );
};
