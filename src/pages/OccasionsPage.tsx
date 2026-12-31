import React, { useMemo, useState } from 'react';
import { Gift, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { OccasionCategory, OccasionItem } from '../types';
import { formatDateByPreference, parseLocalDateKey, toLocalDateKey } from '../utils/dateUtils';
import { StationeryCard } from '../components/ui/StationeryCard';

function getDaysUntil(dateStr: string): number {
  const today = parseLocalDateKey(toLocalDateKey(new Date()));
  const target = parseLocalDateKey(dateStr);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export const OccasionsPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const items = planner.occasionsList ?? [];

  const [name, setName] = useState('');
  const [date, setDate] = useState(() => toLocalDateKey(new Date()));
  const [category, setCategory] = useState<OccasionCategory>('birthday');
  const [notes, setNotes] = useState('');

  if (!user) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date) return;
    const item: OccasionItem = {
      id: `occ-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: name.trim(),
      date,
      category,
      notes: notes.trim(),
    };
    updatePlanner((prev) => ({
      ...prev,
      occasionsList: [item, ...(prev.occasionsList ?? [])],
    }));
    setName('');
    setNotes('');
  };

  const handleDelete = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      occasionsList: (prev.occasionsList ?? []).filter((o) => o.id !== id),
    }));
  };

  const sortedItems = useMemo(() => {
    return [...items]
      .map((item) => ({ item, diff: getDaysUntil(item.date) }))
      .sort((a, b) => {
        const aFuture = a.diff >= 0 ? 0 : 1;
        const bFuture = b.diff >= 0 ? 0 : 1;
        if (aFuture !== bFuture) return aFuture - bFuture;
        if (aFuture === 0) return a.diff - b.diff;
        return b.diff - a.diff;
      });
  }, [items]);

  const countdownLabel = (diff: number) => {
    if (diff === 0) return isId ? 'Hari ini!' : 'Today!';
    if (diff > 0) return isId ? `${diff} hari lagi` : `In ${diff} days`;
    return isId ? `${Math.abs(diff)} hari lalu` : `${Math.abs(diff)} days ago`;
  };

  const categoryLabel = (c: OccasionCategory) => {
    if (c === 'birthday') return isId ? 'Ulang Tahun' : 'Birthday';
    if (c === 'anniversary') return isId ? 'Anniversary' : 'Anniversary';
    if (c === 'holiday') return isId ? 'Liburan' : 'Holiday';
    if (c === 'family') return isId ? 'Keluarga' : 'Family';
    return isId ? 'Lainnya' : 'Other';
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
          <Gift className="h-5 w-5" strokeWidth={1.7} />
        </div>
        <div>
          <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
            {isId ? 'Momen Spesial' : 'Occasions'}
          </h1>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            {isId
              ? 'Hitung mundur otomatis untuk ulang tahun, anniversary, dan acara keluarga.'
              : 'Automatic countdowns for birthdays, anniversaries, holidays & family moments.'}
          </p>
        </div>
      </div>

      {/* Add Occasion */}
      <StationeryCard>
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isId ? 'Nama momen (mis. Ulang Tahun Ibu)' : 'Occasion name...'}
            className="lg:col-span-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as OccasionCategory)}
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
          >
            <option value="birthday">{categoryLabel('birthday')}</option>
            <option value="anniversary">{categoryLabel('anniversary')}</option>
            <option value="holiday">{categoryLabel('holiday')}</option>
            <option value="family">{categoryLabel('family')}</option>
            <option value="other">{categoryLabel('other')}</option>
          </select>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={isId ? 'Catatan kado atau rencana...' : 'Gift idea or plan notes...'}
            className="sm:col-span-2 lg:col-span-3 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs text-[var(--ink-primary)]"
          />

          <button
            type="submit"
            disabled={!name.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{isId ? 'Simpan Momen' : 'Save Occasion'}</span>
          </button>
        </form>
      </StationeryCard>

      {/* Countdown List */}
      {sortedItems.length === 0 ? (
        <StationeryCard>
          <div className="py-10 text-center">
            <Gift className="mx-auto h-9 w-9 text-[var(--ink-muted)]" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
              {isId ? 'Belum ada momen spesial' : 'No special occasions yet'}
            </p>
          </div>
        </StationeryCard>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {sortedItems.map(({ item, diff }) => (
            <StationeryCard key={item.id} className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      diff === 0
                        ? 'bg-[var(--accent-primary)] text-white'
                        : diff > 0
                          ? 'border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--ink-primary)]'
                          : 'bg-[var(--bg-paper)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {countdownLabel(diff)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label="Delete occasion"
                    className="text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <h3 className="mt-2 text-base font-bold text-[var(--ink-primary)]">{item.name}</h3>
                <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                  {formatDateByPreference(item.date, user.dateFormat)} · {categoryLabel(item.category)}
                </p>
                {item.notes && (
                  <p className="mt-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs text-[var(--ink-secondary)]">
                    {item.notes}
                  </p>
                )}
              </div>
            </StationeryCard>
          ))}
        </div>
      )}
    </div>
  );
};
