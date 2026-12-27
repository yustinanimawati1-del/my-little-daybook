import React, { useState } from 'react';
import { Check, Edit3, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { GoalItem, GoalStatus, GoalSubItem, GoalTerm } from '../types';
import { formatDateByPreference, toLocalDateKey } from '../utils/dateUtils';
import { HeartDoodle, StarDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';
import { PageIllustration } from '../components/ui/PageIllustration';

const TERM_META: Record<
  GoalTerm,
  { label: string; idLabel: string; range: string; idRange: string; example: string; idExample: string }
> = {
  short: {
    label: 'Short-term',
    idLabel: 'Jangka Pendek',
    range: '1–3 months',
    idRange: '1–3 bulan',
    example: 'Read two books this month',
    idExample: 'Membaca dua buku bulan ini',
  },
  medium: {
    label: 'Medium-term',
    idLabel: 'Jangka Menengah',
    range: '3–12 months',
    idRange: '3–12 bulan',
    example: 'Save money for a new laptop within six months',
    idExample: 'Menabung untuk laptop baru dalam enam bulan',
  },
  long: {
    label: 'Long-term',
    idLabel: 'Jangka Panjang',
    range: '1–5 years',
    idRange: '1–5 tahun',
    example: 'Build a sustainable online business within three years',
    idExample: 'Membangun usaha online berkelanjutan dalam tiga tahun',
  },
};

export const GoalsPage: React.FC = () => {
  const { user, language, t, planner, updatePlanner } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);
  const [termFilter, setTermFilter] = useState<'all' | GoalTerm>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showIdeas, setShowIdeas] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [term, setTerm] = useState<GoalTerm>('short');
  const [startDate, setStartDate] = useState(() => toLocalDateKey(new Date()));
  const [targetDate, setTargetDate] = useState(() => toLocalDateKey(new Date()));
  const [status, setStatus] = useState<GoalStatus>('in_progress');
  const [progress, setProgress] = useState(0);
  const [notes, setNotes] = useState('');

  // Quick add milestone / action step per goal card
  const [newMilestoneText, setNewMilestoneText] = useState<Record<string, string>>({});
  const [newStepText, setNewStepText] = useState<Record<string, string>>({});

  if (!user) return null;

  const goals = planner.goalItems ?? [];
  const filteredGoals =
    termFilter === 'all' ? goals : goals.filter((g) => g.term === termFilter);

  const syncGoalPreviews = (nextItems: GoalItem[]) =>
    nextItems.slice(0, 4).map((g) => ({
      id: g.id,
      title: g.title,
      term: g.term,
      progress: g.progress,
      targetDate: g.targetDate,
    }));

  const openNewGoal = (presetTerm: GoalTerm = 'short') => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setTerm(presetTerm);
    setStartDate(toLocalDateKey(new Date()));
    setTargetDate(toLocalDateKey(new Date()));
    setStatus('in_progress');
    setProgress(0);
    setNotes('');
    setModalOpen(true);
  };

  const openEditGoal = (g: GoalItem) => {
    setEditingId(g.id);
    setTitle(g.title);
    setDescription(g.description);
    setTerm(g.term);
    setStartDate(g.startDate);
    setTargetDate(g.targetDate);
    setStatus(g.status);
    setProgress(g.progress);
    setNotes(g.notes);
    setModalOpen(true);
  };

  const saveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    updatePlanner((prev) => {
      const current = prev.goalItems ?? [];
      let nextItems: GoalItem[];
      if (editingId) {
        nextItems = current.map((g) =>
          g.id === editingId
            ? {
                ...g,
                title: title.trim(),
                description: description.trim(),
                term,
                startDate,
                targetDate,
                status,
                progress,
                notes: notes.trim(),
              }
            : g,
        );
      } else {
        const created: GoalItem = {
          id: `gol-${Date.now()}`,
          title: title.trim(),
          description: description.trim(),
          term,
          startDate,
          targetDate,
          milestones: [],
          actionSteps: [],
          progress,
          status,
          notes: notes.trim(),
        };
        nextItems = [created, ...current];
      }
      return {
        ...prev,
        goalItems: nextItems,
        goals: syncGoalPreviews(nextItems),
      };
    });
    setModalOpen(false);
  };

  const deleteGoal = (id: string) => {
    if (!window.confirm('Delete this goal?')) return;
    updatePlanner((prev) => {
      const nextItems = (prev.goalItems ?? []).filter((g) => g.id !== id);
      return {
        ...prev,
        goalItems: nextItems,
        goals: syncGoalPreviews(nextItems),
      };
    });
  };

  const addSubItem = (goalId: string, kind: 'milestones' | 'actionSteps') => {
    const text = (kind === 'milestones' ? newMilestoneText[goalId] : newStepText[goalId]) ?? '';
    if (!text.trim()) return;
    const item: GoalSubItem = {
      id: `${kind}-${Date.now()}`,
      title: text.trim(),
      completed: false,
    };
    updatePlanner((prev) => ({
      ...prev,
      goalItems: (prev.goalItems ?? []).map((g) =>
        g.id === goalId ? { ...g, [kind]: [...g[kind], item] } : g,
      ),
    }));
    if (kind === 'milestones') {
      setNewMilestoneText((m) => ({ ...m, [goalId]: '' }));
    } else {
      setNewStepText((s) => ({ ...s, [goalId]: '' }));
    }
  };

  const toggleSubItem = (goalId: string, kind: 'milestones' | 'actionSteps', itemId: string) => {
    updatePlanner((prev) => {
      const nextItems = (prev.goalItems ?? []).map((g) => {
        if (g.id !== goalId) return g;
        const updatedList = g[kind].map((sub) =>
          sub.id === itemId ? { ...sub, completed: !sub.completed } : sub,
        );
        const updatedGoal = { ...g, [kind]: updatedList };
        const allSub = [...updatedGoal.milestones, ...updatedGoal.actionSteps];
        if (allSub.length > 0) {
          const done = allSub.filter((x) => x.completed).length;
          updatedGoal.progress = Math.round((done / allSub.length) * 100);
          if (updatedGoal.progress === 100) updatedGoal.status = 'completed';
        }
        return updatedGoal;
      });
      return {
        ...prev,
        goalItems: nextItems,
        goals: syncGoalPreviews(nextItems),
      };
    });
  };

  const updateProgressSlider = (goalId: string, val: number) => {
    updatePlanner((prev) => {
      const nextItems = (prev.goalItems ?? []).map((g) =>
        g.id === goalId
          ? {
              ...g,
              progress: val,
              status: val === 100 ? ('completed' as GoalStatus) : g.status,
            }
          : g,
      );
      return {
        ...prev,
        goalItems: nextItems,
        goals: syncGoalPreviews(nextItems),
      };
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-2.5">
          <PageIllustration
            page="goals"
            alt={t('goals.title')}
            fallback={<HeartDoodle size={28} />}
          />
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {t('goals.title')}
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {t('goals.subtitle')}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setShowIdeas((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            {language === 'id' ? (showIdeas ? 'Tutup Ide' : 'Cari Ide') : showIdeas ? 'Hide Ideas' : 'Need Ideas?'}
          </button>
          <button
            type="button"
            onClick={() => openNewGoal('short')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-95"
          >
            <Plus className="h-4 w-4" /> {t('goals.newGoal')}
          </button>
        </div>
      </div>

      {/* Helpful Examples Banner (only shown when user asks for ideas) */}
      {showIdeas && (
        <StationeryCard className="bg-[var(--bg-soft)]/70">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
            <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>{language === 'id' ? 'Ide Target untuk Menginspirasi' : 'Goal Ideas to Inspire You'}</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {(['short', 'medium', 'long'] as GoalTerm[]).map((termKey) => (
              <div
                key={termKey}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] p-3"
              >
                <div className="text-[11px] font-bold text-[var(--accent-primary)]">
                  {language === 'id' ? TERM_META[termKey].idLabel : TERM_META[termKey].label} (
                  {language === 'id' ? TERM_META[termKey].idRange : TERM_META[termKey].range})
                </div>
                <div className="mt-1 text-xs font-semibold text-[var(--ink-primary)]">
                  “{language === 'id' ? TERM_META[termKey].idExample : TERM_META[termKey].example}”
                </div>
              </div>
            ))}
          </div>
        </StationeryCard>
      )}

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'short', 'medium', 'long'] as const).map((termTab) => (
          <button
            key={termTab}
            type="button"
            onClick={() => setTermFilter(termTab)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              termFilter === termTab
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
            }`}
          >
            {termTab === 'all'
              ? tx('All Goals', 'Semua Target')
              : `${language === 'id' ? TERM_META[termTab].idLabel : TERM_META[termTab].label} (${language === 'id' ? TERM_META[termTab].idRange : TERM_META[termTab].range})`}
          </button>
        ))}
      </div>

      {/* Goals Grid */}
      {filteredGoals.length === 0 ? (
        <StationeryCard className="p-8 text-center">
          <StarDoodle size={36} className="mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--ink-secondary)]">
            {tx('No goals in this category yet.', 'Belum ada target di kategori ini.')}
          </p>
        </StationeryCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredGoals.map((goal) => (
            <StationeryCard key={goal.id} washi>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[var(--accent-primary-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--ink-primary)]">
                      {language === 'id' ? TERM_META[goal.term].idLabel : TERM_META[goal.term].label}
                    </span>
                    <span className="rounded-full bg-[var(--bg-soft-alt)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]">
                      {goal.status === 'not_started'
                        ? tx('Not Started', 'Belum Mulai')
                        : goal.status === 'in_progress'
                          ? tx('In Progress', 'Berjalan')
                          : goal.status === 'completed'
                            ? tx('Completed', 'Selesai')
                            : tx('Paused', 'Dijeda')}
                    </span>
                  </div>
                  <h2 className="font-round mt-1.5 text-base font-bold text-[var(--ink-primary)]">
                    {goal.title}
                  </h2>
                  {goal.description && (
                    <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">{goal.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditGoal(goal)}
                    aria-label="Edit goal"
                    className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteGoal(goal.id)}
                    aria-label="Delete goal"
                    className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-2 text-[11px] text-[var(--ink-muted)]">
                {formatDateByPreference(goal.startDate, user.dateFormat)} →{' '}
                {formatDateByPreference(goal.targetDate, user.dateFormat)}
              </div>

              {/* Progress Slider */}
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-xs font-bold">
                  <span className="text-[var(--ink-secondary)]">{tx('Progress', 'Progres')}</span>
                  <span className="text-[var(--accent-primary)]">{goal.progress}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={goal.progress}
                  onChange={(e) => updateProgressSlider(goal.id, Number(e.target.value))}
                  aria-label={`Progress for ${goal.title}`}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>

              {/* Milestones & Action Steps */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3">
                  <div className="mb-2 text-[11px] font-bold uppercase text-[var(--ink-secondary)]">
                    {tx('Milestones', 'Pencapaian')}
                  </div>
                  <div className="space-y-1.5">
                    {goal.milestones.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleSubItem(goal.id, 'milestones', m.id)}
                        className="flex w-full items-center gap-2 text-left text-xs"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            m.completed
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                              : 'border-[var(--border-dashed)] bg-white'
                          }`}
                        >
                          {m.completed && <Check className="h-2.5 w-2.5" />}
                        </span>
                        <span
                          className={
                            m.completed
                              ? 'line-through text-[var(--ink-muted)]'
                              : 'text-[var(--ink-primary)]'
                          }
                        >
                          {m.title}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-1">
                    <input
                      type="text"
                      value={newMilestoneText[goal.id] ?? ''}
                      onChange={(e) =>
                        setNewMilestoneText((prev) => ({ ...prev, [goal.id]: e.target.value }))
                      }
                      placeholder={tx('Add milestone...', 'Tambah pencapaian...')}
                      className="min-w-0 flex-1 rounded-lg border border-[var(--border-paper)] bg-white px-2 py-1 text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => addSubItem(goal.id, 'milestones')}
                      aria-label="Add milestone"
                      className="rounded-lg bg-[var(--accent-primary-soft)] px-2 py-1 text-[11px] font-bold text-[var(--ink-primary)]"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3">
                  <div className="mb-2 text-[11px] font-bold uppercase text-[var(--ink-secondary)]">
                    {tx('Action Steps', 'Langkah Aksi')}
                  </div>
                  <div className="space-y-1.5">
                    {goal.actionSteps.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleSubItem(goal.id, 'actionSteps', s.id)}
                        className="flex w-full items-center gap-2 text-left text-xs"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            s.completed
                              ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                              : 'border-[var(--border-dashed)] bg-white'
                          }`}
                        >
                          {s.completed && <Check className="h-2.5 w-2.5" />}
                        </span>
                        <span
                          className={
                            s.completed
                              ? 'line-through text-[var(--ink-muted)]'
                              : 'text-[var(--ink-primary)]'
                          }
                        >
                          {s.title}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-1">
                    <input
                      type="text"
                      value={newStepText[goal.id] ?? ''}
                      onChange={(e) =>
                        setNewStepText((prev) => ({ ...prev, [goal.id]: e.target.value }))
                      }
                      placeholder={tx('Add step...', 'Tambah langkah...')}
                      className="min-w-0 flex-1 rounded-lg border border-[var(--border-paper)] bg-white px-2 py-1 text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => addSubItem(goal.id, 'actionSteps')}
                      aria-label="Add action step"
                      className="rounded-lg bg-[var(--accent-secondary-soft)] px-2 py-1 text-[11px] font-bold text-[var(--ink-primary)]"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {goal.notes && (
                <p className="mt-3 rounded-xl bg-[var(--bg-soft)]/50 px-3 py-2 text-[11px] text-[var(--ink-secondary)]">
                  {tx('Note:', 'Catatan:')} {goal.notes}
                </p>
              )}
            </StationeryCard>
          ))}
        </div>
      )}

      {/* Goal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit Goal' : 'New Goal'}
            className="paper-card w-full max-w-md p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {editingId ? tx('Edit Goal', 'Edit Target') : tx('Create a New Goal', 'Buat Target Baru')}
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

            <form onSubmit={saveGoal} className="space-y-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={tx('Goal title...', 'Judul target...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={tx('Why does this goal matter to you?', 'Mengapa target ini penting bagimu?')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Category', 'Kategori')}
                  </label>
                  <select
                    value={term}
                    onChange={(e) => setTerm(e.target.value as GoalTerm)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  >
                    <option value="short">{tx('Short-term (1–3m)', 'Jangka Pendek (1–3b)')}</option>
                    <option value="medium">{tx('Medium-term (3–12m)', 'Jangka Menengah (3–12b)')}</option>
                    <option value="long">{tx('Long-term (1–5y)', 'Jangka Panjang (1–5t)')}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as GoalStatus)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  >
                    <option value="not_started">{tx('Not Started', 'Belum Mulai')}</option>
                    <option value="in_progress">{tx('In Progress', 'Berjalan')}</option>
                    <option value="completed">{tx('Completed', 'Selesai')}</option>
                    <option value="paused">{tx('Paused', 'Dijeda')}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Start Date', 'Tanggal Mulai')}
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Target Date', 'Tanggal Target')}
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={tx('Notes...', 'Catatan...')}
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
                  {editingId ? tx('Save Goal', 'Simpan Target') : tx('Create Goal', 'Buat Target')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
