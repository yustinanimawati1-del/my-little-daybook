import React, { useEffect, useMemo, useState } from 'react';
import {
  Apple,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Droplets,
  Heart,
  HeartHandshake,
  Sparkles,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { CycleDayLog, CycleFlowLevel, CycleTrackerData, ThemeId } from '../types';
import { addDays, formatDateByPreference, toLocalDateKey } from '../utils/dateUtils';
import { StationeryCard } from '../components/ui/StationeryCard';
import { PregnancyModePanel } from '../components/cycle/PregnancyModePanel';

const THEME_FOLDER_MAP: Record<ThemeId, string> = {
  'pastel-kawaii': 'cozy-bakery-bear',
  'sakura-garden': 'sakura-garden',
  'matcha-days': 'matcha-days',
  'creamy-cafe': 'creamy-cafe',
  'minimal-mono': 'minimal-mono',
  'burgundy-rose': 'burgundy-rose',
  'cloud-blue': 'cloud-blue',
};

const FLOW_OPTIONS: {
  id: CycleFlowLevel;
  en: string;
  idLabel: string;
  pillClass: string;
  dotClass: string;
}[] = [
  {
    id: 'none',
    en: 'None',
    idLabel: 'Tidak ada',
    pillClass: 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]',
    dotClass: 'bg-stone-300',
  },
  {
    id: 'spotting',
    en: 'Spotting',
    idLabel: 'Bercak',
    pillClass: 'border-rose-200 bg-rose-50/70 text-rose-800',
    dotClass: 'bg-rose-200',
  },
  {
    id: 'light',
    en: 'Light',
    idLabel: 'Ringan',
    pillClass: 'border-rose-200 bg-rose-100/80 text-rose-900',
    dotClass: 'bg-rose-300',
  },
  {
    id: 'medium',
    en: 'Medium',
    idLabel: 'Sedang',
    pillClass: 'border-rose-300 bg-rose-200/80 text-rose-950',
    dotClass: 'bg-rose-400',
  },
  {
    id: 'heavy',
    en: 'Heavy',
    idLabel: 'Deras',
    pillClass: 'border-rose-400 bg-rose-300/75 text-rose-950',
    dotClass: 'bg-rose-500',
  },
];

const MOOD_OPTIONS = [
  { id: 'Tenang', en: 'Calm', idLabel: 'Tenang' },
  { id: 'Senang', en: 'Happy', idLabel: 'Senang' },
  { id: 'Lelah', en: 'Tired', idLabel: 'Lelah' },
  { id: 'Sensitif', en: 'Sensitive', idLabel: 'Sensitif' },
  { id: 'Cemas', en: 'Anxious', idLabel: 'Cemas' },
  { id: 'Berenergi', en: 'Energized', idLabel: 'Berenergi' },
];

const SYMPTOM_OPTIONS = [
  { id: 'Kram ringan', en: 'Mild cramps', idLabel: 'Kram ringan' },
  { id: 'Kram kuat', en: 'Strong cramps', idLabel: 'Kram kuat' },
  { id: 'Sakit kepala', en: 'Headache', idLabel: 'Sakit kepala' },
  { id: 'Kembung', en: 'Bloating', idLabel: 'Kembung' },
  { id: 'Nyeri punggung', en: 'Backache', idLabel: 'Nyeri punggung' },
  { id: 'Craving manis', en: 'Sweet cravings', idLabel: 'Craving manis' },
  { id: 'Jerawat', en: 'Breakouts', idLabel: 'Jerawat' },
];

const SELF_CARE_OPTIONS = [
  { id: 'Minum air hangat', en: 'Warm water', idLabel: 'Minum air hangat' },
  { id: 'Kompres hangat', en: 'Warm compress', idLabel: 'Kompres hangat' },
  { id: 'Istirahat cukup', en: 'Good rest', idLabel: 'Istirahat cukup' },
  { id: 'Teh herbal', en: 'Herbal tea', idLabel: 'Teh herbal' },
  { id: 'Stretching ringan', en: 'Light stretching', idLabel: 'Stretching ringan' },
];

interface PeriodEpisode {
  startDate: string;
  endDate: string;
  durationDays: number;
}

function diffDaysBetween(laterKey: string, earlierKey: string): number {
  const a = new Date(`${laterKey}T12:00:00`).getTime();
  const b = new Date(`${earlierKey}T12:00:00`).getTime();
  return Math.round((a - b) / 86400000);
}

function computePeriodEpisodes(logs: Record<string, CycleDayLog>): PeriodEpisode[] {
  const flowDates = Object.values(logs)
    .filter((l) => l.flow && l.flow !== 'none')
    .map((l) => l.date)
    .sort();

  if (flowDates.length === 0) return [];

  const episodes: PeriodEpisode[] = [];
  let start = flowDates[0];
  let prev = flowDates[0];

  for (let i = 1; i < flowDates.length; i++) {
    const curr = flowDates[i];
    const gap = diffDaysBetween(curr, prev);
    if (gap <= 2) {
      prev = curr;
    } else {
      episodes.push({
        startDate: start,
        endDate: prev,
        durationDays: diffDaysBetween(prev, start) + 1,
      });
      start = curr;
      prev = curr;
    }
  }
  episodes.push({
    startDate: start,
    endDate: prev,
    durationDays: diffDaysBetween(prev, start) + 1,
  });

  return episodes;
}

export const CycleTrackerPage: React.FC = () => {
  const { user, language, locale, t, planner, updatePlanner } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);

  const todayKey = toLocalDateKey(new Date());
  const [cursorMonth, setCursorMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const cycleData: CycleTrackerData = planner.cycleTracker ?? {
    averageCycleLength: 28,
    averagePeriodLength: 5,
    logs: {},
  };

  const themeFolder = THEME_FOLDER_MAP[user?.theme ?? 'pastel-kawaii'] ?? 'cozy-bakery-bear';
  const illustrationSrc = `${import.meta.env.BASE_URL}illustrations/${themeFolder}/period-tracker.png`;

  useEffect(() => {
    setImgFailed(false);
  }, [themeFolder]);

  // Daily form state synced with selectedDate
  const existingLog = cycleData.logs[selectedDate];
  const [flow, setFlow] = useState<CycleFlowLevel>(existingLog?.flow ?? 'none');
  const [moods, setMoods] = useState<string[]>(existingLog?.moods ?? []);
  const [symptoms, setSymptoms] = useState<string[]>(existingLog?.symptoms ?? []);
  const [selfCare, setSelfCare] = useState<string[]>(existingLog?.selfCare ?? []);
  const [notes, setNotes] = useState<string>(existingLog?.notes ?? '');

  useEffect(() => {
    const log = cycleData.logs[selectedDate];
    setFlow(log?.flow ?? 'none');
    setMoods(log?.moods ?? []);
    setSymptoms(log?.symptoms ?? []);
    setSelfCare(log?.selfCare ?? []);
    setNotes(log?.notes ?? '');
  }, [selectedDate, cycleData.logs]);

  const episodes = useMemo(() => computePeriodEpisodes(cycleData.logs), [cycleData.logs]);
  const latestEpisode = episodes.length > 0 ? episodes[episodes.length - 1] : null;

  const predictedDates = useMemo(() => {
    const set = new Set<string>();
    if (!latestEpisode) return set;
    const nextStart = addDays(latestEpisode.startDate, cycleData.averageCycleLength);
    for (let i = 0; i < cycleData.averagePeriodLength; i++) {
      set.add(addDays(nextStart, i));
    }
    return set;
  }, [latestEpisode, cycleData.averageCycleLength, cycleData.averagePeriodLength]);

  const cycleStatusText = useMemo(() => {
    if (!latestEpisode) {
      return tx(
        'No cycle logs yet — tap any date on the calendar to start.',
        'Belum ada catatan siklus — ketuk tanggal di kalender untuk mulai.',
      );
    }
    const todayLog = cycleData.logs[todayKey];
    const daysSinceStart = diffDaysBetween(todayKey, latestEpisode.startDate);
    if (
      (todayLog?.flow && todayLog.flow !== 'none') ||
      (daysSinceStart >= 0 && daysSinceStart < cycleData.averagePeriodLength)
    ) {
      const dayNumber = Math.max(1, daysSinceStart + 1);
      return tx(`Cycle Day ${dayNumber}`, `Hari ke-${dayNumber}`);
    }
    const nextStart = addDays(latestEpisode.startDate, cycleData.averageCycleLength);
    const daysUntil = diffDaysBetween(nextStart, todayKey);
    if (daysUntil > 0) {
      return tx(
        `±${daysUntil} days until next cycle`,
        `±${daysUntil} hari menuju siklus berikutnya`,
      );
    }
    if (daysUntil === 0) {
      return tx('Estimated to start today', 'Perkiraan mulai hari ini');
    }
    return tx(
      `±${Math.abs(daysUntil)} days past estimate`,
      `±${Math.abs(daysUntil)} hari melewati perkiraan`,
    );
  }, [latestEpisode, cycleData.logs, cycleData.averageCycleLength, cycleData.averagePeriodLength, todayKey, language]);

  if (!user) return null;

  const year = cursorMonth.getFullYear();
  const month = cursorMonth.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset =
    user.firstDayOfWeek === 'monday' ? (firstDayOfMonth + 6) % 7 : firstDayOfMonth;

  const weekdayHeaders = Array.from({ length: 7 }, (_, i) => {
    const baseSunday = new Date(2024, 0, 7); // Sunday
    const dayIndex = user.firstDayOfWeek === 'monday' ? (i + 1) % 7 : i;
    const d = new Date(baseSunday);
    d.setDate(baseSunday.getDate() + dayIndex);
    return d.toLocaleDateString(locale, { weekday: 'short' });
  });

  const updateCycleSettings = (avgCycle: number, avgPeriod: number) => {
    const safeCycle = Math.max(18, Math.min(60, Math.round(avgCycle || 28)));
    const safePeriod = Math.max(1, Math.min(15, Math.round(avgPeriod || 5)));
    updatePlanner((prev) => ({
      ...prev,
      cycleTracker: {
        averageCycleLength: safeCycle,
        averagePeriodLength: safePeriod,
        logs: prev.cycleTracker?.logs ?? {},
      },
    }));
  };

  const toggleChip = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    const isEmpty =
      flow === 'none' &&
      moods.length === 0 &&
      symptoms.length === 0 &&
      selfCare.length === 0 &&
      notes.trim() === '';

    updatePlanner((prev) => {
      const current = prev.cycleTracker ?? {
        averageCycleLength: 28,
        averagePeriodLength: 5,
        logs: {},
      };
      const nextLogs = { ...current.logs };
      if (isEmpty) {
        delete nextLogs[selectedDate];
      } else {
        nextLogs[selectedDate] = {
          date: selectedDate,
          flow,
          moods,
          symptoms,
          selfCare,
          notes: notes.trim(),
          updatedAt: new Date().toISOString(),
        };
      }
      return {
        ...prev,
        cycleTracker: {
          ...current,
          logs: nextLogs,
        },
      };
    });
    setSavedNotice(tx('Daily cycle log saved!', 'Catatan hari ini tersimpan!'));
    setTimeout(() => setSavedNotice(null), 2200);
  };

  const handleDeleteLog = () => {
    updatePlanner((prev) => {
      const current = prev.cycleTracker ?? {
        averageCycleLength: 28,
        averagePeriodLength: 5,
        logs: {},
      };
      const nextLogs = { ...current.logs };
      delete nextLogs[selectedDate];
      return {
        ...prev,
        cycleTracker: {
          ...current,
          logs: nextLogs,
        },
      };
    });
    setFlow('none');
    setMoods([]);
    setSymptoms([]);
    setSelfCare([]);
    setNotes('');
    setSavedNotice(tx('Day log cleared.', 'Catatan hari ini dihapus.'));
    setTimeout(() => setSavedNotice(null), 2200);
  };

  const recentPeriods = [...episodes].reverse().slice(0, 5);
  const trackerMode = planner.pregnancyData?.mode ?? 'cycle';
  const setTrackerMode = (mode: 'cycle' | 'pregnancy') => {
    updatePlanner((prev) => ({
      ...prev,
      pregnancyData: {
        ...(prev.pregnancyData ?? {
          mode,
          kickLogs: {},
          hospitalBag: [],
          doctorNotes: '',
        }),
        mode,
      },
    }));
  };

  return (
    <div className="space-y-5">
      {/* Mode Switcher: Siklus | Kehamilan */}
      <div className="inline-flex rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] p-1 shadow-2xs">
        <button
          type="button"
          onClick={() => setTrackerMode('cycle')}
          className={`min-h-[40px] rounded-full px-4 text-xs font-bold transition ${
            trackerMode === 'cycle'
              ? 'bg-[var(--accent-primary)] text-white shadow-2xs'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
          }`}
        >
          {tx('Cycle', 'Siklus')}
        </button>
        <button
          type="button"
          onClick={() => setTrackerMode('pregnancy')}
          className={`min-h-[40px] rounded-full px-4 text-xs font-bold transition ${
            trackerMode === 'pregnancy'
              ? 'bg-[var(--accent-primary)] text-white shadow-2xs'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
          }`}
        >
          {tx('Pregnancy / Baby', 'Kehamilan')}
        </button>
      </div>

      {trackerMode === 'pregnancy' ? (
        <PregnancyModePanel />
      ) : (
        <>
      {/* 1. Cycle Summary Card */}
      <StationeryCard washi washiColor="var(--accent-primary-soft)">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            {(user.showDoodles ||
              user.theme === 'minimal-mono' ||
              user.theme === 'burgundy-rose' ||
              user.theme === 'cloud-blue') &&
              (!imgFailed ? (
                <img
                  src={illustrationSrc}
                  alt={t('nav.cycle')}
                  loading="lazy"
                  decoding="async"
                  onError={() => setImgFailed(true)}
                  className="pointer-events-none h-12 w-12 shrink-0 select-none object-contain sm:h-16 sm:w-16"
                />
              ) : (
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border sm:h-14 sm:w-14 ${
                    user.theme === 'minimal-mono'
                      ? 'border-[#E9E9E7] bg-[#F1F1EF] text-[#37352F]'
                      : user.theme === 'burgundy-rose'
                        ? 'border-[#E8CBD2] bg-[#F9ECEF] text-[#7B1E3A]'
                        : user.theme === 'cloud-blue'
                          ? 'border-[#C9DFEE] bg-[#E6F1FA] text-[#4A80A8]'
                          : 'border-[var(--border-paper)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  }`}
                >
                  <Droplets
                    className="h-6 w-6"
                    strokeWidth={user.theme === 'minimal-mono' ? 1.6 : 1.8}
                  />
                </div>
              ))}

            <div>
              <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
                {t('nav.cycle')}
              </h1>
              <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-paper)] px-3 py-1 text-xs font-bold text-[var(--ink-primary)] border border-[var(--border-paper)]">
                <Heart className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>{cycleStatusText}</span>
              </p>
            </div>
          </div>

          {/* Editable Cycle & Period Length */}
          <div className="grid grid-cols-2 gap-2.5 sm:w-auto">
            <label className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-[11px] font-bold text-[var(--ink-secondary)]">
              <span className="block">{tx('Avg. cycle (days)', 'Rata-rata siklus (hari)')}</span>
              <input
                type="number"
                min={18}
                max={60}
                value={cycleData.averageCycleLength}
                onChange={(e) =>
                  updateCycleSettings(Number(e.target.value), cycleData.averagePeriodLength)
                }
                className="mt-1 w-20 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1 text-xs font-extrabold text-[var(--ink-primary)]"
              />
            </label>
            <label className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-[11px] font-bold text-[var(--ink-secondary)]">
              <span className="block">{tx('Period length (days)', 'Lama haid (hari)')}</span>
              <input
                type="number"
                min={1}
                max={15}
                value={cycleData.averagePeriodLength}
                onChange={(e) =>
                  updateCycleSettings(cycleData.averageCycleLength, Number(e.target.value))
                }
                className="mt-1 w-20 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1 text-xs font-extrabold text-[var(--ink-primary)]"
              />
            </label>
          </div>
        </div>

        <p className="mt-3 text-[11px] italic text-[var(--ink-muted)]">
          {tx(
            'Estimates are for personal tracking only, not medical diagnosis or advice.',
            'Perkiraan ini hanya untuk catatan pribadi, bukan diagnosis atau saran medis.',
          )}
        </p>
      </StationeryCard>

      {/* 2. Collapsible Tips & Saran Sehat Saat Haid */}
      <StationeryCard>
        <button
          type="button"
          onClick={() => setTipsOpen((o) => !o)}
          aria-expanded={tipsOpen}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-round text-sm font-bold text-[var(--ink-primary)] sm:text-base">
                {tx('Period Comfort & Wellness Tips', 'Tips & Saran Sehat Saat Haid')}
              </h2>
              <p className="text-[11px] text-[var(--ink-muted)]">
                {tx(
                  'Gentle daily care, nutrition, hygiene & when to see a doctor',
                  'Perawatan harian, asupan makanan, kebersihan & kapan perlu ke dokter',
                )}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] p-1.5 text-[var(--ink-secondary)]">
            {tipsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>

        {tipsOpen && (
          <div className="mt-4 grid grid-cols-1 gap-3.5 border-t border-dashed border-[var(--border-dashed)] pt-4 md:grid-cols-2">
            {/* a. Meredakan Kram & Nyeri */}
            <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[var(--ink-primary)]">
                <HeartHandshake className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>
                  {tx(
                    'Relieving Cramps & Discomfort (Daily Care)',
                    'Meredakan Kram & Nyeri (Perawatan Harian)',
                  )}
                </span>
              </div>
              <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
                <li>
                  Kompres hangat di perut bagian bawah atau punggung bawah selama 15–20 menit untuk membantu otot rahim lebih rileks.
                </li>
                <li>
                  Perbanyak minum air hangat dan istirahat cukup; hidrasi membantu mengurangi kembung.
                </li>
                <li>
                  Lakukan peregangan ringan (stretching), jalan santai, atau yoga lembut selama 10–15 menit untuk membantu melancarkan aliran darah.
                </li>
                <li>Pijat lembut area perut bawah dengan gerakan melingkar.</li>
                <li>
                  Obat pereda nyeri bebas (seperti ibuprofen atau parasetamol) umumnya dapat membantu jika nyeri terasa mengganggu, sesuai aturan pakai di kemasan dan kondisi kesehatan masing-masing.
                </li>
              </ul>
            </div>

            {/* b. Asupan Makanan & Minuman */}
            <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[var(--ink-primary)]">
                <Apple className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>{tx('Nourishing Food & Drinks', 'Asupan Makanan & Minuman')}</span>
              </div>
              <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
                <li>
                  Pilih makanan kaya zat besi (bayam, daging tanpa lemak, telur, tahu, tempe, kacang-kacangan) untuk membantu mengganti zat besi yang hilang.
                </li>
                <li>
                  Konsumsi sumber vitamin C (jeruk, stroberi, jambu) agar penyerapan zat besi lebih optimal.
                </li>
                <li>
                  Asupan magnesium &amp; omega-3 (pisang, alpukat, ikan, kacang almond) dapat membantu mengurangi kram dan menjaga mood.
                </li>
                <li>
                  Kurangi sementara garam berlebih, kafein tinggi, dan minuman terlalu manis untuk membantu meredakan kembung serta rasa lelah.
                </li>
              </ul>
            </div>

            {/* c. Kebersihan Menstruasi */}
            <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[var(--ink-primary)]">
                <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>{tx('Menstrual Hygiene', 'Kebersihan Menstruasi')}</span>
              </div>
              <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
                <li>
                  Ganti pembalut setiap 4–6 jam sekali (atau lebih cepat jika sudah penuh) agar tetap nyaman dan mencegah iritasi maupun infeksi.
                </li>
                <li>
                  Jika memakai menstrual cup atau tampon, ikuti durasi pemakaian yang dianjurkan pada kemasan dan cuci tangan sebelum serta sesudah mengganti.
                </li>
                <li>
                  Bersihkan area kewanitaan cukup dengan air bersih dari arah depan ke belakang dan keringkan lembut.
                </li>
                <li>
                  Gunakan pakaian dalam berbahan katun yang menyerap keringat dan tidak terlalu ketat.
                </li>
              </ul>
            </div>

            {/* d. Tanda untuk Memeriksakan Diri ke Dokter (warm pastel accent, not harsh red) */}
            <div className="rounded-2xl border border-amber-200/90 bg-amber-50/70 p-4 text-[#6B4E2E]">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold">
                <Stethoscope className="h-4 w-4 text-amber-700" />
                <span>
                  {tx(
                    'When to Check In With a Doctor',
                    'Tanda untuk Memeriksakan Diri ke Dokter',
                  )}
                </span>
              </div>
              <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed">
                <li>
                  Nyeri haid terasa sangat berat hingga mengganggu aktivitas harian dan tidak membaik dengan kompres hangat atau istirahat.
                </li>
                <li>
                  Perdarahan sangat deras (harus mengganti pembalut setiap 1–2 jam) atau berlangsung lebih dari 7–8 hari.
                </li>
                <li>
                  Siklus tiba-tiba menjadi sangat tidak teratur atau berhenti lebih dari 3 bulan tanpa sebab yang jelas.
                </li>
                <li>
                  Disertai demam, pusing hebat, nyeri panggul di luar masa haid, atau keluar cairan berbau tidak biasa.
                </li>
              </ul>
            </div>
          </div>
        )}
      </StationeryCard>

      {/* 3. Interactive Monthly Calendar + Daily Log Form */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Monthly Calendar */}
        <StationeryCard className="lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[var(--accent-primary)]" />
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {cursorMonth.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCursorMonth(new Date(year, month - 1, 1))}
                aria-label={tx('Previous month', 'Bulan sebelumnya')}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCursorMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedDate(todayKey);
                }}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
              >
                {t('common.today')}
              </button>
              <button
                type="button"
                onClick={() => setCursorMonth(new Date(year, month + 1, 1))}
                aria-label={tx('Next month', 'Bulan berikutnya')}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[var(--ink-muted)]">
            {weekdayHeaders.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: startOffset }).map((_, i) => (
              <div key={`empty-${i}`} className="h-11 sm:h-12" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const log = cycleData.logs[dateKey];
              const hasFlow = Boolean(log?.flow && log.flow !== 'none');
              const hasNotesOrChips = Boolean(
                log &&
                  (log.moods.length > 0 ||
                    log.symptoms.length > 0 ||
                    log.selfCare.length > 0 ||
                    log.notes.trim().length > 0),
              );
              const isPredicted = predictedDates.has(dateKey) && !hasFlow;
              const isSelected = selectedDate === dateKey;
              const isToday = todayKey === dateKey;

              const flowTint =
                log?.flow === 'heavy'
                  ? 'bg-rose-200/80 text-rose-950'
                  : log?.flow === 'medium'
                    ? 'bg-rose-100 text-rose-950'
                    : log?.flow === 'light'
                      ? 'bg-rose-50 text-rose-900'
                      : log?.flow === 'spotting'
                        ? 'bg-rose-50/60 text-rose-800'
                        : 'bg-[var(--bg-paper)] text-[var(--ink-primary)]';

              const dotColor =
                log?.flow === 'heavy'
                  ? 'bg-rose-500'
                  : log?.flow === 'medium'
                    ? 'bg-rose-400'
                    : log?.flow === 'light'
                      ? 'bg-rose-300'
                      : log?.flow === 'spotting'
                        ? 'bg-rose-200'
                        : '';

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => setSelectedDate(dateKey)}
                  className={`relative flex h-11 flex-col items-center justify-center rounded-2xl border text-xs font-bold transition sm:h-12 ${flowTint} ${
                    isSelected
                      ? 'ring-2 ring-[var(--accent-primary)] border-[var(--accent-primary)]'
                      : isPredicted
                        ? 'border-dashed border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/30'
                        : 'border-[var(--border-paper)] hover:bg-[var(--bg-soft)]'
                  }`}
                >
                  <span className={isToday ? 'underline decoration-2 underline-offset-2' : ''}>
                    {day}
                  </span>
                  <div className="mt-0.5 flex items-center gap-0.5">
                    {hasFlow && <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />}
                    {!hasFlow && hasNotesOrChips && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
                    )}
                    {isPredicted && (
                      <span className="h-1.5 w-1.5 rounded-full border border-dashed border-[var(--accent-primary)]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Calendar Legend */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-dashed border-[var(--border-dashed)] pt-3 text-[11px] font-semibold text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
              {tx('Logged flow', 'Catatan aliran')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-md border border-dashed border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/35" />
              {tx('Estimated next cycle', 'Perkiraan siklus berikutnya')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
              {tx('Mood / notes', 'Mood / catatan')}
            </span>
          </div>
        </StationeryCard>

        {/* Daily Log Form */}
        <StationeryCard className="lg:col-span-5">
          <form onSubmit={handleSaveLog} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[var(--border-dashed)] pb-3">
              <div>
                <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                  {tx('Daily Cycle Log', 'Catatan Harian')}
                </h2>
                <p className="text-xs font-semibold text-[var(--ink-secondary)]">
                  {formatDateByPreference(selectedDate, user.dateFormat)}
                </p>
              </div>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                  <Check className="h-3 w-3" /> {savedNotice}
                </span>
              )}
            </div>

            {/* Flow */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
                {tx('Flow', 'Aliran')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FLOW_OPTIONS.map((opt) => {
                  const active = flow === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFlow(opt.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/25 ' + opt.pillClass
                          : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${opt.dotClass}`} />
                      <span>{tx(opt.en, opt.idLabel)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mood */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
                {tx('Mood', 'Suasana Hati (Mood)')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {MOOD_OPTIONS.map((m) => {
                  const active = moods.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleChip(moods, m.id, setMoods)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                          : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                      }`}
                    >
                      {tx(m.en, m.idLabel)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Symptoms */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
                {tx('Symptoms', 'Gejala')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SYMPTOM_OPTIONS.map((s) => {
                  const active = symptoms.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleChip(symptoms, s.id, setSymptoms)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                          : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                      }`}
                    >
                      {tx(s.en, s.idLabel)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Self-Care */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
                {tx('Self-Care', 'Perawatan Diri (Self-Care)')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SELF_CARE_OPTIONS.map((sc) => {
                  const active = selfCare.includes(sc.id);
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => toggleChip(selfCare, sc.id, setSelfCare)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-secondary-soft)] text-[var(--ink-primary)]'
                          : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                      }`}
                    >
                      {tx(sc.en, sc.idLabel)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label
                htmlFor="cycle-notes"
                className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]"
              >
                {tx('Personal Notes', 'Catatan Pribadi')}
              </label>
              <textarea
                id="cycle-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={tx(
                  'Write how your body feels today...',
                  'Tulis catatan ringan tentang kondisimu hari ini...',
                )}
                className="w-full rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3 text-xs leading-relaxed text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent-primary)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 rounded-full bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
              >
                {tx('Save Log', 'Simpan Catatan')}
              </button>
              <button
                type="button"
                onClick={handleDeleteLog}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-xs font-bold text-[var(--ink-secondary)] hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{tx('Clear Day', 'Hapus Catatan Hari Ini')}</span>
              </button>
            </div>
          </form>
        </StationeryCard>
      </div>

      {/* 4. Riwayat Singkat (3–5 Periode Terakhir) */}
      <StationeryCard>
        <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
          {tx('Recent Cycle History', 'Riwayat Singkat')}
        </h2>
        {recentPeriods.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-5 text-center text-xs text-[var(--ink-secondary)]">
            {tx(
              'Once you log flow days, your recent period dates and durations will appear here.',
              'Setelah Anda mencatat hari aliran, riwayat tanggal mulai, selesai, dan durasinya akan muncul otomatis di sini.',
            )}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {recentPeriods.map((ep) => {
              const estEnd =
                ep.durationDays >= cycleData.averagePeriodLength
                  ? ep.endDate
                  : addDays(ep.startDate, cycleData.averagePeriodLength - 1);
              return (
                <div
                  key={ep.startDate}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-3"
                >
                  <div>
                    <div className="text-xs font-bold text-[var(--ink-primary)]">
                      {formatDateByPreference(ep.startDate, user.dateFormat)} –{' '}
                      {formatDateByPreference(estEnd, user.dateFormat)}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                      {tx('Logged days:', 'Hari tercatat:')} {ep.durationDays}{' '}
                      {tx('days', 'hari')}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--accent-primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)]">
                    {ep.durationDays} {tx('d', 'hari')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </StationeryCard>
        </>
      )}
    </div>
  );
};
