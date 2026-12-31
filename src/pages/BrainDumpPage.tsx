import React, { useMemo, useState } from 'react';
import { ArrowRightCircle, Brain, Check, Heart, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { BrainDumpItem, DailyTask } from '../types';
import { toLocalDateKey } from '../utils/dateUtils';
import { StationeryCard } from '../components/ui/StationeryCard';

type BrainFilter = 'all' | 'favorites' | 'moved';

const PASTEL_CARD_COLORS = [
  { id: 'blush', hex: '#FDE8EE', label: 'Blush' },
  { id: 'butter', hex: '#FFF6DB', label: 'Butter' },
  { id: 'mint', hex: '#ECF6EE', label: 'Mint' },
  { id: 'sky', hex: '#E9F2FA', label: 'Sky' },
  { id: 'lavender', hex: '#F2ECFA', label: 'Lavender' },
];

export const BrainDumpPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const [text, setText] = useState('');
  const [selectedColor, setSelectedColor] = useState(PASTEL_CARD_COLORS[0].hex);
  const [filter, setFilter] = useState<BrainFilter>('all');
  const [toast, setToast] = useState<string | null>(null);

  if (!user) return null;

  const isId = language === 'id';
  const isNeutralTheme =
    user.theme === 'minimal-mono' ||
    user.theme === 'burgundy-rose' ||
    user.theme === 'cloud-blue';
  const items = planner.brainDumpItems ?? [];

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    const newItem: BrainDumpItem = {
      id: `bd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: trimmed,
      color: selectedColor,
      favorite: false,
      movedToDaily: false,
      createdAt: new Date().toISOString(),
    };
    updatePlanner((prev) => ({
      ...prev,
      brainDumpItems: [newItem, ...(prev.brainDumpItems ?? [])],
    }));
    setText('');
    notify(isId ? 'Pikiran tersimpan!' : 'Thought saved!');
  };

  const toggleFavorite = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      brainDumpItems: (prev.brainDumpItems ?? []).map((item) =>
        item.id === id ? { ...item, favorite: !item.favorite } : item,
      ),
    }));
  };

  const moveToDaily = (item: BrainDumpItem) => {
    const todayKey = toLocalDateKey(new Date());
    const newTask: DailyTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: item.text,
      date: todayKey,
      priority: item.favorite ? 'high' : 'medium',
      category: 'Brain Dump',
      completed: false,
      recurrence: 'none',
    };
    updatePlanner((prev) => {
      const nextTasks = [newTask, ...(prev.dailyTasks ?? [])];
      const nextPriorities = [
        {
          id: newTask.id,
          title: newTask.title,
          priority: newTask.priority,
          completed: false,
          category: newTask.category,
        },
        ...(prev.priorities ?? []),
      ].slice(0, 6);
      return {
        ...prev,
        dailyTasks: nextTasks,
        priorities: nextPriorities,
        brainDumpItems: (prev.brainDumpItems ?? []).map((bd) =>
          bd.id === item.id ? { ...bd, movedToDaily: true } : bd,
        ),
      };
    });
    notify(isId ? 'Ditambahkan ke Rencana Harian!' : 'Added to Today!');
  };

  const deleteItem = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      brainDumpItems: (prev.brainDumpItems ?? []).filter((item) => item.id !== id),
    }));
  };

  const visibleItems = useMemo(() => {
    const filtered = items.filter((item) => {
      if (filter === 'favorites') return item.favorite;
      if (filter === 'moved') return item.movedToDaily;
      return true;
    });
    // Sort favorites to the top, then newest first
    return [...filtered].sort((a, b) => {
      if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [items, filter]);

  return (
    <div className="collage-grid-paper space-y-5 rounded-3xl border border-[var(--border-paper)]/70 p-3 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
            <Brain className="h-5 w-5" strokeWidth={1.7} />
          </div>
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              Brain Dump
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Tuangkan ide & isi kepala dengan cepat, lalu pilih yang paling penting.'
                : 'Quickly capture your thoughts & ideas, then promote what matters most.'}
            </p>
          </div>
        </div>

        {toast && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800">
            <Check className="h-3.5 w-3.5" />
            {toast}
          </span>
        )}
      </div>

      {/* Add Brain Dump Form */}
      <StationeryCard>
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                isId
                  ? 'Tulis satu pikiran atau ide di sini...'
                  : 'Type a thought or idea here...'
              }
              className="flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{isId ? 'Tambah Kartu' : 'Add Card'}</span>
            </button>
          </div>

          {!isNeutralTheme && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-[var(--ink-secondary)]">
                {isId ? 'Warna kartu:' : 'Card tint:'}
              </span>
              {PASTEL_CARD_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedColor(c.hex)}
                  aria-label={c.label}
                  className={`h-5 w-5 rounded-full border transition ${
                    selectedColor === c.hex
                      ? 'scale-110 border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/30'
                      : 'border-[var(--border-paper)]'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </form>
      </StationeryCard>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: isId ? 'Semua' : 'All', count: items.length },
            {
              id: 'favorites',
              label: isId ? 'Favorit ❤️' : 'Favorites ❤️',
              count: items.filter((i) => i.favorite).length,
            },
            {
              id: 'moved',
              label: isId ? 'Sudah Dipindah' : 'Moved to Today',
              count: items.filter((i) => i.movedToDaily).length,
            },
          ] as { id: BrainFilter; label: string; count: number }[]
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                  : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      {visibleItems.length === 0 ? (
        <StationeryCard>
          <div className="py-10 text-center">
            <Brain className="mx-auto h-9 w-9 text-[var(--ink-muted)]" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
              {isId ? 'Belum ada kartu pikiran' : 'No thought cards yet'}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Ketik apa pun yang ada di pikiranmu di kotak atas.'
                : 'Type anything on your mind in the box above.'}
            </p>
          </div>
        </StationeryCard>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className="paper-card flex flex-col justify-between gap-3 p-4 transition"
              style={
                !isNeutralTheme && item.color
                  ? { backgroundColor: item.color }
                  : undefined
              }
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold leading-relaxed text-[var(--ink-primary)] break-words">
                  {item.text}
                </p>
                {item.favorite && (
                  <span className="shrink-0 rounded-full bg-[var(--bg-card)]/80 px-2 py-0.5 text-[10px] font-bold text-[var(--accent-primary)]">
                    ★
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[var(--border-dashed)] pt-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.id)}
                    aria-label={isId ? 'Tandai penting' : 'Mark favorite'}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                      item.favorite
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                        : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                    }`}
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${item.favorite ? 'fill-current' : ''}`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => moveToDaily(item)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                      item.movedToDaily
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
                    }`}
                  >
                    <ArrowRightCircle className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    <span>
                      {item.movedToDaily
                        ? isId
                          ? 'Sudah di Rencana'
                          : 'Added to Today'
                        : isId
                          ? 'Pindah ke Rencana Harian'
                          : 'Add to Today'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  aria-label={isId ? 'Hapus kartu' : 'Delete card'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-muted)] transition hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
