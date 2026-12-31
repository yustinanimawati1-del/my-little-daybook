import React, { useMemo, useState } from 'react';
import {
  Baby,
  Check,
  Footprints,
  Plus,
  RotateCcw,
  ShoppingBag,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { HospitalBagItem, PregnancyData } from '../../types';
import { StationeryCard } from '../ui/StationeryCard';
import { toLocalDateKey } from '../../utils/dateUtils';

const DEFAULT_BAG: HospitalBagItem[] = [
  { id: 'hb-1', title: 'Baju ganti ibu & pakaian nyaman', packed: false },
  { id: 'hb-2', title: 'Dokumen (KTP, KK, buku KIA/kontrol)', packed: false },
  { id: 'hb-3', title: 'Perlengkapan bayi (popok, bedong, baju)', packed: false },
];

export const PregnancyModePanel: React.FC = () => {
  const { language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const todayKey = toLocalDateKey(new Date());

  const data: PregnancyData = planner.pregnancyData ?? {
    mode: 'pregnancy',
    kickLogs: {},
    hospitalBag: DEFAULT_BAG,
    doctorNotes: '',
  };

  const [newBagItem, setNewBagItem] = useState('');

  const updatePregnancy = (updater: (prev: PregnancyData) => PregnancyData) => {
    updatePlanner((prev) => {
      const cur: PregnancyData = prev.pregnancyData ?? {
        mode: 'pregnancy',
        kickLogs: {},
        hospitalBag: DEFAULT_BAG,
        doctorNotes: '',
      };
      return {
        ...prev,
        pregnancyData: updater(cur),
      };
    });
  };

  const progress = useMemo(() => {
    const now = new Date();
    const todayMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    let lmpMs: number | null = null;
    let dueMs: number | null = null;

    if (data.lmpDate) {
      const parsed = new Date(`${data.lmpDate}T00:00:00`).getTime();
      if (!Number.isNaN(parsed)) {
        lmpMs = parsed;
        dueMs = parsed + 280 * 24 * 60 * 60 * 1000;
      }
    }
    if (data.dueDate) {
      const parsedDue = new Date(`${data.dueDate}T00:00:00`).getTime();
      if (!Number.isNaN(parsedDue)) {
        dueMs = parsedDue;
        if (!lmpMs) lmpMs = parsedDue - 280 * 24 * 60 * 60 * 1000;
      }
    }

    if (!lmpMs || !dueMs) {
      return { week: null, daysLeft: null, pct: 0 };
    }

    const daysPregnant = Math.max(0, Math.floor((todayMs - lmpMs) / (1000 * 60 * 60 * 24)));
    const week = Math.min(42, Math.max(1, Math.floor(daysPregnant / 7) + 1));
    const daysLeft = Math.round((dueMs - todayMs) / (1000 * 60 * 60 * 24));
    const pct = Math.min(100, Math.max(0, Math.round((daysPregnant / 280) * 100)));
    return { week, daysLeft, pct };
  }, [data.lmpDate, data.dueDate]);

  const todayKicks = data.kickLogs[todayKey] ?? 0;

  return (
    <div className="space-y-5">
      {/* Summary & HPHT / HPL */}
      <StationeryCard washi washiColor="var(--accent-primary-soft)">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
              <Baby className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
                {progress.week
                  ? isId
                    ? `Minggu ke-${progress.week}`
                    : `Week ${progress.week}`
                  : isId
                    ? 'Mode Kehamilan'
                    : 'Pregnancy Tracker'}
              </h2>
              <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
                {progress.daysLeft !== null
                  ? progress.daysLeft > 0
                    ? isId
                      ? `± ${progress.daysLeft} hari menuju kelahiran (${progress.pct}%)`
                      : `± ${progress.daysLeft} days to due date (${progress.pct}%)`
                    : progress.daysLeft === 0
                      ? isId
                        ? 'Hari perkiraan lahir hari ini!'
                        : 'Estimated due date is today!'
                      : isId
                        ? 'HPL telah terlewati'
                        : 'Past due date'
                  : isId
                    ? 'Masukkan HPHT atau HPL untuk melihat minggu kehamilan.'
                    : 'Enter LMP or Due Date to calculate pregnancy week.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                {isId ? 'HPHT (Hari Pertama Haid Terakhir)' : 'LMP Date'}
              </label>
              <input
                type="date"
                value={data.lmpDate ?? ''}
                onChange={(e) =>
                  updatePregnancy((p) => ({ ...p, lmpDate: e.target.value || undefined }))
                }
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                {isId ? 'Perkiraan Lahir (HPL)' : 'Estimated Due Date'}
              </label>
              <input
                type="date"
                value={data.dueDate ?? ''}
                onChange={(e) =>
                  updatePregnancy((p) => ({ ...p, dueDate: e.target.value || undefined }))
                }
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)]"
              />
            </div>
          </div>
        </div>

        {progress.week !== null && (
          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-paper)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${progress.pct}%` }}
            />
          </div>
        )}

        <p className="mt-3 text-[11px] text-[var(--ink-muted)]">
          {isId
            ? 'Pengingat lembut: fitur ini hanya alat bantu pencatatan harian, bukan pengganti saran tenaga medis.'
            : 'Gentle reminder: this is a personal daily log only and not a substitute for medical advice.'}
        </p>
      </StationeryCard>

      {/* Kick Counter + Hospital Bag */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Kick Counter */}
        <StationeryCard>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-round flex items-center gap-2 text-base font-bold text-[var(--ink-primary)]">
              <Footprints className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>{isId ? 'Hitung Gerakan Hari Ini' : 'Kick Counter Today'}</span>
            </h3>
            <span className="font-hand text-3xl font-bold text-[var(--accent-primary)]">
              {todayKicks}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                updatePregnancy((p) => ({
                  ...p,
                  kickLogs: { ...p.kickLogs, [todayKey]: (p.kickLogs[todayKey] ?? 0) + 1 },
                }))
              }
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-sm font-bold text-white shadow-xs hover:opacity-95"
            >
              <Plus className="h-4 w-4" />
              <span>{isId ? '+1 Gerakan' : '+1 Kick'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                updatePregnancy((p) => ({
                  ...p,
                  kickLogs: { ...p.kickLogs, [todayKey]: 0 },
                }))
              }
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 text-xs font-bold text-[var(--ink-secondary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isId ? 'Reset Hari Ini' : 'Reset Today'}</span>
            </button>
          </div>
        </StationeryCard>

        {/* Hospital Bag Checklist */}
        <StationeryCard>
          <h3 className="font-round mb-3 flex items-center gap-2 text-base font-bold text-[var(--ink-primary)]">
            <ShoppingBag className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>{isId ? 'Tas Lahiran' : 'Hospital Bag'}</span>
          </h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newBagItem.trim()) return;
              updatePregnancy((p) => ({
                ...p,
                hospitalBag: [
                  ...p.hospitalBag,
                  { id: `hb-${Date.now()}`, title: newBagItem.trim(), packed: false },
                ],
              }));
              setNewBagItem('');
            }}
            className="mb-3 flex gap-2"
          >
            <input
              type="text"
              value={newBagItem}
              onChange={(e) => setNewBagItem(e.target.value)}
              placeholder={isId ? 'Tambah perlengkapan...' : 'Add hospital bag item...'}
              className="min-w-0 flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
            />
            <button
              type="submit"
              disabled={!newBagItem.trim()}
              className="min-h-[40px] rounded-xl bg-[var(--accent-primary)] px-3 text-xs font-bold text-white disabled:opacity-45"
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>

          <div className="space-y-1.5">
            {data.hospitalBag.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() =>
                    updatePregnancy((p) => ({
                      ...p,
                      hospitalBag: p.hospitalBag.map((b) =>
                        b.id === item.id ? { ...b, packed: !b.packed } : b,
                      ),
                    }))
                  }
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                      item.packed
                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                        : 'border-[var(--border-paper)] bg-[var(--bg-card)]'
                    }`}
                  >
                    {item.packed && <Check className="h-3 w-3" />}
                  </span>
                  <span
                    className={
                      item.packed
                        ? 'text-[var(--ink-muted)] line-through'
                        : 'font-semibold text-[var(--ink-primary)]'
                    }
                  >
                    {item.title}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updatePregnancy((p) => ({
                      ...p,
                      hospitalBag: p.hospitalBag.filter((b) => b.id !== item.id),
                    }))
                  }
                  className="text-[var(--ink-muted)] hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </StationeryCard>
      </div>

      {/* Doctor / Midwife Notes */}
      <StationeryCard>
        <h3 className="font-round mb-2 flex items-center gap-2 text-base font-bold text-[var(--ink-primary)]">
          <Stethoscope className="h-4 w-4 text-[var(--accent-primary)]" />
          <span>{isId ? 'Catatan Kontrol & Pertanyaan untuk Dokter/Bidan' : 'Doctor / Midwife Checkup Notes'}</span>
        </h3>
        <textarea
          rows={3}
          value={data.doctorNotes}
          onChange={(e) =>
            updatePregnancy((p) => ({ ...p, doctorNotes: e.target.value }))
          }
          placeholder={
            isId
              ? 'Tulis jadwal kontrol, hasil USG, atau pertanyaan untuk dokter/bidan...'
              : 'Write checkup dates, ultrasound notes, or questions for your doctor...'
          }
          className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
        />
      </StationeryCard>
    </div>
  );
};
