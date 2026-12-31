import React, { useMemo, useState } from 'react';
import {
  Baby,
  Backpack,
  CalendarHeart,
  Check,
  Gift,
  Heart,
  MessageSquareHeart,
  Minus,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { KidItem, KidItemType, KidProfile } from '../types';
import { StationeryCard } from '../components/ui/StationeryCard';
import { toLocalDateKey } from '../utils/dateUtils';

const KID_AVATARS = ['🐻', '🐰', '🐥', '🦊', '🐱', '🐼', '🦁', '🍓', '🌸', '⭐'];
const KID_COLORS = ['#FFF6DB', '#FDE8EE', '#ECF6EE', '#E9F2FA', '#F2ECFA', '#FFEFE2'];

function getAgeAndNextBirthday(birthDate: string, isId: boolean) {
  if (!birthDate) return { ageLabel: '—', bdayCountdown: null };
  const dob = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return { ageLabel: '—', bdayCountdown: null };

  const now = new Date();
  let years = now.getFullYear() - dob.getFullYear();
  let months = now.getMonth() - dob.getMonth();
  if (now.getDate() < dob.getDate()) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const ageLabel =
    years > 0
      ? isId
        ? `${years} thn ${months} bln`
        : `${years}y ${months}m`
      : isId
        ? `${Math.max(0, months)} bln`
        : `${Math.max(0, months)}m`;

  const todayMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  let nextBday = new Date(now.getFullYear(), dob.getMonth(), dob.getDate());
  if (nextBday.getTime() < todayMs) {
    nextBday = new Date(now.getFullYear() + 1, dob.getMonth(), dob.getDate());
  }
  const diffDays = Math.round((nextBday.getTime() - todayMs) / (1000 * 60 * 60 * 24));
  const bdayCountdown =
    diffDays === 0
      ? isId
        ? 'Ulang tahun hari ini! 🎉'
        : 'Birthday today! 🎉'
      : isId
        ? `${diffDays} hari lagi ulang tahun`
        : `${diffDays} days to birthday`;

  return { ageLabel, bdayCountdown };
}

export const KidsPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';

  const profiles = planner.kidsProfiles ?? [];
  const allItems = planner.kidsItems ?? [];

  const [selectedKidId, setSelectedKidId] = useState<string>(
    () => profiles[0]?.id ?? '',
  );
  const activeKid = useMemo(
    () => profiles.find((p) => p.id === selectedKidId) ?? profiles[0] ?? null,
    [profiles, selectedKidId],
  );

  // Add Kid Modal
  const [addKidOpen, setAddKidOpen] = useState(false);
  const [kidName, setKidName] = useState('');
  const [kidAvatar, setKidAvatar] = useState('🐻');
  const [kidColor, setKidColor] = useState(KID_COLORS[0]);
  const [kidBirth, setKidBirth] = useState('2022-05-14');
  const [kidGoal, setKidGoal] = useState(
    isId ? '20 bintang untuk ke akuarium' : '20 stars for aquarium trip',
  );

  // Quick inputs
  const [apptTitle, setApptTitle] = useState('');
  const [apptDate, setApptDate] = useState(() => toLocalDateKey(new Date()));
  const [apptTime, setApptTime] = useState('10:00');
  const [schoolInput, setSchoolInput] = useState('');
  const [quoteInput, setQuoteInput] = useState('');
  const [routineInput, setRoutineInput] = useState('');

  if (!user) return null;

  const kidItems = activeKid
    ? allItems.filter((i) => i.kidId === activeKid.id)
    : [];

  const appointments = kidItems.filter((i) => i.type === 'appointment');
  const schoolItems = kidItems.filter((i) => i.type === 'school');
  const quotes = kidItems.filter((i) => i.type === 'quote');
  const routines = kidItems.filter((i) => i.type === 'routine');

  const handleAddKid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kidName.trim()) return;
    const newKid: KidProfile = {
      id: `kid-${Date.now()}`,
      name: kidName.trim(),
      avatar: kidAvatar,
      color: kidColor,
      birthDate: kidBirth,
      starCount: 0,
      rewardGoal: kidGoal.trim() || (isId ? 'Hadiah spesial' : 'Special reward'),
      createdAt: new Date().toISOString(),
    };
    updatePlanner((prev) => ({
      ...prev,
      kidsProfiles: [...(prev.kidsProfiles ?? []), newKid],
    }));
    setSelectedKidId(newKid.id);
    setKidName('');
    setAddKidOpen(false);
  };

  const updateActiveKid = (updater: (k: KidProfile) => KidProfile) => {
    if (!activeKid) return;
    updatePlanner((prev) => ({
      ...prev,
      kidsProfiles: (prev.kidsProfiles ?? []).map((k) =>
        k.id === activeKid.id ? updater(k) : k,
      ),
    }));
  };

  const addItem = (
    type: KidItemType,
    title: string,
    extra?: { date?: string; time?: string },
  ) => {
    if (!activeKid || !title.trim()) return;
    const item: KidItem = {
      id: `ki-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      kidId: activeKid.id,
      type,
      title: title.trim(),
      date: extra?.date,
      time: extra?.time,
      completed: false,
    };
    updatePlanner((prev) => ({
      ...prev,
      kidsItems: [item, ...(prev.kidsItems ?? [])],
    }));
  };

  const toggleItem = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      kidsItems: (prev.kidsItems ?? []).map((i) =>
        i.id === id ? { ...i, completed: !i.completed } : i,
      ),
    }));
  };

  const deleteItem = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      kidsItems: (prev.kidsItems ?? []).filter((i) => i.id !== id),
    }));
  };

  const ageInfo = activeKid
    ? getAgeAndNextBirthday(activeKid.birthDate, isId)
    : { ageLabel: '—', bdayCountdown: null };

  return (
    <div className="collage-grid-paper space-y-5 rounded-3xl border border-[var(--border-paper)]/70 p-3 sm:p-5">
      {/* Header & Kid Profile Switcher */}
      <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/95 p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
              <Heart className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div>
              <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
                {isId ? 'Anak' : 'Kids'}
              </h1>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                {isId
                  ? 'Bintang kebaikan, jadwal anak, keperluan sekolah, dan momen lucu.'
                  : 'Star rewards, kid schedules, school checklist, and cute quotes.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAddKidOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 text-xs font-bold text-white shadow-xs hover:opacity-95"
          >
            <Plus className="h-4 w-4" />
            <span>{isId ? 'Tambah Anak' : 'Add Child'}</span>
          </button>
        </div>

        {/* Profile Switcher Pills */}
        {profiles.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {profiles.map((p) => {
              const active = activeKid?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedKidId(p.id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)] ring-1 ring-[var(--accent-primary)]/40'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                  }`}
                >
                  <span className="text-base">{p.avatar}</span>
                  <span>{p.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!activeKid ? (
        <StationeryCard className="bg-[var(--bg-card)]/95">
          <div className="py-10 text-center">
            <Baby className="mx-auto h-10 w-10 text-[var(--ink-muted)]" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-bold text-[var(--ink-primary)]">
              {isId ? 'Belum ada profil anak' : 'No child profile yet'}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Ketuk "+ Tambah Anak" untuk mulai mencatat rutinitas & bintang kebaikan.'
                : 'Tap "+ Add Child" to start tracking routines & star rewards.'}
            </p>
          </div>
        </StationeryCard>
      ) : (
        <>
          {/* Active Kid Info + Star Rewards */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Age & Birthday Countdown */}
            <div
              className="paper-card p-4 sm:p-5 vision-collage-card flex flex-col justify-between gap-3"
              style={{ '--card-pastel': activeKid.color } as React.CSSProperties}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/90 text-3xl shadow-xs">
                    {activeKid.avatar}
                  </span>
                  <div>
                    <h2 className="font-hand text-3xl font-bold text-[var(--ink-primary)]">
                      {activeKid.name}
                    </h2>
                    <p className="text-xs font-semibold text-[var(--ink-secondary)]">
                      {isId ? 'Usia:' : 'Age:'} {ageInfo.ageLabel}
                    </p>
                  </div>
                </div>
                {ageInfo.bdayCountdown && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-card)]/90 px-3 py-1.5 text-xs font-bold text-[var(--accent-primary)] shadow-2xs">
                    <Gift className="h-3.5 w-3.5" />
                    <span>{ageInfo.bdayCountdown}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)]/80 px-3 py-2">
                <label
                  htmlFor="kid-birthdate-edit"
                  className="text-xs font-bold text-[var(--ink-secondary)]"
                >
                  {isId ? 'Tanggal Lahir:' : 'Birth Date:'}
                </label>
                <input
                  id="kid-birthdate-edit"
                  type="date"
                  value={activeKid.birthDate || ''}
                  onChange={(e) =>
                    updateActiveKid((k) => ({ ...k, birthDate: e.target.value }))
                  }
                  className="min-h-[36px] rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
            </div>

            {/* Star Rewards ("Bintang Kebaikan") */}
            <StationeryCard className="bg-[var(--bg-card)]/95">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-amber-400" fill="currentColor" />
                  <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                    {isId ? 'Bintang Kebaikan' : 'Star Rewards'}
                  </h2>
                </div>
                <span className="font-hand text-3xl font-bold text-[var(--accent-primary)]">
                  ⭐ {activeKid.starCount}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateActiveKid((k) => ({ ...k, starCount: k.starCount + 1 }))
                  }
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3 text-xs font-bold text-white shadow-2xs hover:opacity-95"
                >
                  <Plus className="h-4 w-4" />
                  <span>{isId ? 'Beri Bintang' : 'Give Star'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateActiveKid((k) => ({
                      ...k,
                      starCount: Math.max(0, k.starCount - 1),
                    }))
                  }
                  disabled={activeKid.starCount === 0}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 text-xs font-bold text-[var(--ink-primary)] disabled:opacity-45"
                >
                  <Minus className="h-4 w-4" />
                  <span>{isId ? 'Tukar Hadiah' : 'Redeem'}</span>
                </button>
              </div>

              <div className="mt-3">
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Target Hadiah:' : 'Reward Goal:'}
                </label>
                <input
                  type="text"
                  value={activeKid.rewardGoal}
                  onChange={(e) =>
                    updateActiveKid((k) => ({ ...k, rewardGoal: e.target.value }))
                  }
                  placeholder={
                    isId ? 'Mis. 20 bintang untuk ke akuarium...' : 'e.g. 20 stars for aquarium...'
                  }
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
            </StationeryCard>
          </div>

          {/* 3 Pastel Shortcut Cards */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* 1. Janji Temu */}
            <div
              className="paper-card p-4 sm:p-5 vision-collage-card"
              style={{ '--card-pastel': '#E9F2FA' } as React.CSSProperties}
            >
              <h3 className="font-round mb-3 flex items-center gap-2 text-sm font-bold text-[var(--ink-primary)]">
                <CalendarHeart className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>{isId ? 'Janji Temu' : 'Appointments'}</span>
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addItem('appointment', apptTitle, { date: apptDate, time: apptTime });
                  setApptTitle('');
                }}
                className="mb-3 space-y-2"
              >
                <input
                  type="text"
                  value={apptTitle}
                  onChange={(e) => setApptTitle(e.target.value)}
                  placeholder={isId ? 'Dokter / imunisasi / les...' : 'Doctor / class...'}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
                />
                <div className="flex gap-1.5">
                  <input
                    type="date"
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    className="flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1.5 text-[11px]"
                  />
                  <input
                    type="time"
                    value={apptTime}
                    onChange={(e) => setApptTime(e.target.value)}
                    className="w-24 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1.5 text-[11px]"
                  />
                  <button
                    type="submit"
                    disabled={!apptTitle.trim()}
                    className="min-h-[40px] rounded-xl bg-[var(--accent-primary)] px-3 text-xs font-bold text-white disabled:opacity-45"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </form>
              <div className="space-y-1.5">
                {appointments.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)]/90 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[var(--ink-primary)]">{a.title}</p>
                      <p className="text-[10px] text-[var(--ink-muted)]">
                        {a.date} {a.time ? `· ${a.time}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteItem(a.id)}
                      className="text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Keperluan Sekolah */}
            <div
              className="paper-card p-4 sm:p-5 vision-collage-card"
              style={{ '--card-pastel': '#ECF6EE' } as React.CSSProperties}
            >
              <h3 className="font-round mb-3 flex items-center gap-2 text-sm font-bold text-[var(--ink-primary)]">
                <Backpack className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>{isId ? 'Keperluan Sekolah' : 'School Checklist'}</span>
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addItem('school', schoolInput);
                  setSchoolInput('');
                }}
                className="mb-3 flex gap-1.5"
              >
                <input
                  type="text"
                  value={schoolInput}
                  onChange={(e) => setSchoolInput(e.target.value)}
                  placeholder={isId ? 'Barang / tugas sekolah...' : 'School item / task...'}
                  className="min-w-0 flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
                />
                <button
                  type="submit"
                  disabled={!schoolInput.trim()}
                  className="min-h-[40px] rounded-xl bg-[var(--accent-primary)] px-3 text-xs font-bold text-white disabled:opacity-45"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
              <div className="space-y-1.5">
                {schoolItems.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)]/90 px-3 py-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(s.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          s.completed
                            ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                            : 'border-[var(--border-paper)] bg-[var(--bg-paper)]'
                        }`}
                      >
                        {s.completed && <Check className="h-3 w-3" />}
                      </span>
                      <span
                        className={
                          s.completed
                            ? 'text-[var(--ink-muted)] line-through'
                            : 'font-semibold text-[var(--ink-primary)]'
                        }
                      >
                        {s.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(s.id)}
                      className="text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Kata Lucu Hari Ini */}
            <div
              className="paper-card p-4 sm:p-5 vision-collage-card"
              style={{ '--card-pastel': '#FDE8EE' } as React.CSSProperties}
            >
              <h3 className="font-round mb-3 flex items-center gap-2 text-sm font-bold text-[var(--ink-primary)]">
                <MessageSquareHeart className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>{isId ? 'Kata Lucu Hari Ini' : 'Cute Quotes'}</span>
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addItem('quote', quoteInput, { date: toLocalDateKey(new Date()) });
                  setQuoteInput('');
                }}
                className="mb-3 flex gap-1.5"
              >
                <input
                  type="text"
                  value={quoteInput}
                  onChange={(e) => setQuoteInput(e.target.value)}
                  placeholder={isId ? 'Ucapan menggemaskan...' : 'Cute quote...'}
                  className="min-w-0 flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
                />
                <button
                  type="submit"
                  disabled={!quoteInput.trim()}
                  className="min-h-[40px] rounded-xl bg-[var(--accent-primary)] px-3 text-xs font-bold text-white disabled:opacity-45"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
              <div className="space-y-1.5">
                {quotes.map((q) => (
                  <div
                    key={q.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)]/90 px-3 py-2"
                  >
                    <div>
                      <p className="font-hand text-base font-bold text-[var(--ink-primary)]">
                        {q.title}
                      </p>
                      {q.date && (
                        <p className="text-[10px] text-[var(--ink-muted)]">{q.date}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteItem(q.id)}
                      className="text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Seksi: Hari Ini, Pelan-Pelan */}
          <StationeryCard className="bg-[var(--bg-card)]/95">
            <h2 className="font-round mb-3 flex items-center gap-2 text-base font-bold text-[var(--ink-primary)]">
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>{isId ? 'Hari Ini, Pelan-Pelan' : 'Today, Gently'}</span>
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addItem('routine', routineInput);
                setRoutineInput('');
              }}
              className="mb-3 flex gap-2"
            >
              <input
                type="text"
                value={routineInput}
                onChange={(e) => setRoutineInput(e.target.value)}
                placeholder={
                  isId
                    ? 'Tambah rutinitas anak (mis. sikat gigi, baca buku)...'
                    : 'Add gentle routine (e.g. brush teeth, story time)...'
                }
                className="flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none"
              />
              <button
                type="submit"
                disabled={!routineInput.trim()}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white disabled:opacity-45"
              >
                <Plus className="h-4 w-4" />
                <span>{isId ? 'Tambah' : 'Add'}</span>
              </button>
            </form>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {routines.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(r.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                        r.completed
                          ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                          : 'border-[var(--border-paper)] bg-[var(--bg-card)]'
                      }`}
                    >
                      {r.completed && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span
                      className={`text-sm font-semibold ${
                        r.completed
                          ? 'text-[var(--ink-muted)] line-through'
                          : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {r.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem(r.id)}
                    className="inline-flex h-8 w-8 items-center justify-center text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </StationeryCard>
        </>
      )}

      {/* Add Kid Modal */}
      {addKidOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setAddKidOpen(false)}
        >
          <div className="paper-card w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {isId ? 'Tambah Profil Anak' : 'Add Child Profile'}
              </h3>
              <button type="button" onClick={() => setAddKidOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddKid} className="space-y-3">
              <input
                type="text"
                required
                value={kidName}
                onChange={(e) => setKidName(e.target.value)}
                placeholder={isId ? 'Nama panggilan anak...' : 'Child name...'}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Tanggal Lahir' : 'Birth Date'}
                </label>
                <input
                  type="date"
                  value={kidBirth}
                  onChange={(e) => setKidBirth(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {KID_AVATARS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setKidAvatar(av)}
                    className={`h-9 w-9 rounded-xl border text-lg ${
                      kidAvatar === av
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)]'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper)]'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                {KID_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setKidColor(hex)}
                    className={`h-7 w-7 rounded-full border ${
                      kidColor === hex ? 'ring-2 ring-[var(--accent-primary)]' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <input
                type="text"
                value={kidGoal}
                onChange={(e) => setKidGoal(e.target.value)}
                placeholder={isId ? 'Target hadiah bintang...' : 'Star reward goal...'}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full min-h-[40px] rounded-xl bg-[var(--accent-primary)] text-xs font-bold text-white"
              >
                {isId ? 'Simpan Profil' : 'Save Profile'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
