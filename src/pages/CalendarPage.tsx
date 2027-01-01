import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Globe,
  ImagePlus,
  Plus,
  Repeat,
  SmilePlus,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { fetchCountryHolidays } from '../services/holidayService';
import type {
  CalendarDayExtra,
  CalendarEvent,
  CalendarEventCategory,
  RecurrenceRule,
} from '../types';
import {
  addDays,
  formatDateByPreference,
  occursOnDate,
  parseLocalDateKey,
  toLocalDateKey,
} from '../utils/dateUtils';
import { downloadIcsFile } from '../utils/icsExport';
import { CloudDoodle, FlowerDoodle, StarDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';

type CalendarView = 'month' | 'week' | 'day' | 'year';

const DAY_ICONS = [
  '⭐',
  '💖',
  '🎂',
  '☕',
  '🌸',
  '✈️',
  '☀️',
  '🌙',
  '✨',
  '📚',
  '🛍️',
  '🎵',
  '🍀',
  '🎀',
  '😊',
  '🎉',
];

async function compressDayPhoto(file: File, maxWidth = 240): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

const EVENT_CATEGORIES: { id: CalendarEventCategory; label: string; idLabel: string; color: string }[] = [
  { id: 'personal', label: 'Personal', idLabel: 'Pribadi', color: '#F7B7C8' },
  { id: 'appointment', label: 'Appointment', idLabel: 'Janji Temu', color: '#CFE7F8' },
  { id: 'birthday', label: 'Birthday', idLabel: 'Ulang Tahun', color: '#FBE6A2' },
  { id: 'holiday', label: 'Holiday / Special', idLabel: 'Hari Libur / Spesial', color: '#BFE3D8' },
];

export const CalendarPage: React.FC = () => {
  const { user, language, locale, t, planner, updatePlanner } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);
  const [view, setView] = useState<CalendarView>('month');
  const [cursorDate, setCursorDate] = useState<string>(() => toLocalDateKey(new Date()));
  const [showCountryHolidays, setShowCountryHolidays] = useState(true);
  const [countryHolidays, setCountryHolidays] = useState<CalendarEvent[]>([]);
  const [holidaysSupported, setHolidaysSupported] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dayDetailOpen, setDayDetailOpen] = useState(false);
  const [iconPickerDate, setIconPickerDate] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  // Event form state
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(cursorDate);
  const [allDay, setAllDay] = useState(false);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [category, setCategory] = useState<CalendarEventCategory>('personal');
  const [color, setColor] = useState('#F7B7C8');
  const [recurrence, setRecurrence] = useState<RecurrenceRule>('none');
  const [reminderMinutes, setReminderMinutes] = useState<string>('30');
  const [notes, setNotes] = useState('');

  const cursorObj = parseLocalDateKey(cursorDate);
  const activeYear = cursorObj.getFullYear();

  useEffect(() => {
    if (!user?.country) return;
    let cancelled = false;
    void fetchCountryHolidays(user.country, activeYear, true).then((res) => {
      if (cancelled) return;
      setHolidaysSupported(res.supported);
      setCountryHolidays(res.events);
    });
    return () => {
      cancelled = true;
    };
  }, [user?.country, activeYear]);

  if (!user) return null;

  const userEvents = planner.calendarEvents ?? [];
  const dayExtras = planner.calendarDayExtras ?? {};
  const events = showCountryHolidays ? [...userEvents, ...countryHolidays] : userEvents;
  const todayKey = toLocalDateKey(new Date());
  const showDoodles = user.showDoodles && user.theme !== 'minimal-mono' && user.theme !== 'burgundy-rose' && user.theme !== 'cloud-blue';

  const getEventsForDate = (dateKey: string) =>
    events.filter((ev) => occursOnDate(ev.date, dateKey, ev.recurrence));

  const selectedDayEvents = useMemo(
    () => getEventsForDate(cursorDate),
    [events, cursorDate],
  );

  const updateDayExtra = (dateKey: string, patch: Partial<CalendarDayExtra>) => {
    updatePlanner((prev) => {
      const currentExtras = prev.calendarDayExtras ?? {};
      const existing = currentExtras[dateKey] ?? {};
      const merged: CalendarDayExtra = { ...existing, ...patch };
      if (!merged.icon && !merged.photoDataUrl) {
        const rest = { ...currentExtras };
        delete rest[dateKey];
        return { ...prev, calendarDayExtras: rest };
      }
      return {
        ...prev,
        calendarDayExtras: {
          ...currentExtras,
          [dateKey]: merged,
        },
      };
    });
  };

  const handleDayPhotoSelect = async (
    dateKey: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    try {
      const compressed = await compressDayPhoto(file, 240);
      updateDayExtra(dateKey, { photoDataUrl: compressed });
    } catch {
      setPhotoError(tx('Could not process photo.', 'Gagal memproses foto.'));
    } finally {
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const openNewEvent = (targetDate = cursorDate) => {
    setEditingId(null);
    setTitle('');
    setDate(targetDate);
    setAllDay(false);
    setStartTime('10:00');
    setEndTime('11:00');
    setCategory('personal');
    setColor('#F7B7C8');
    setRecurrence('none');
    setReminderMinutes('30');
    setNotes('');
    setModalOpen(true);
  };

  const openEditEvent = (ev: CalendarEvent) => {
    setEditingId(ev.id);
    setTitle(ev.title);
    setDate(ev.date);
    setAllDay(ev.allDay);
    setStartTime(ev.startTime ?? '10:00');
    setEndTime(ev.endTime ?? '11:00');
    setCategory(ev.category);
    setColor(ev.color);
    setRecurrence(ev.recurrence);
    setReminderMinutes(ev.reminderMinutes !== undefined ? String(ev.reminderMinutes) : '');
    setNotes(ev.notes ?? '');
    setModalOpen(true);
  };

  const saveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const nextEvent: CalendarEvent = {
      id: editingId ?? `evt-${Date.now()}`,
      title: title.trim(),
      date,
      allDay,
      startTime: allDay ? undefined : startTime,
      endTime: allDay ? undefined : endTime,
      category,
      color,
      recurrence,
      reminderMinutes: reminderMinutes ? Number(reminderMinutes) : undefined,
      notes: notes.trim() || undefined,
    };

    updatePlanner((prev) => {
      const current = prev.calendarEvents ?? [];
      return {
        ...prev,
        calendarEvents: editingId
          ? current.map((ev) => (ev.id === editingId ? nextEvent : ev))
          : [...current, nextEvent],
      };
    });
    setModalOpen(false);
  };

  const deleteEvent = (id: string) => {
    if (!window.confirm('Delete this calendar event?')) return;
    updatePlanner((prev) => ({
      ...prev,
      calendarEvents: (prev.calendarEvents ?? []).filter((ev) => ev.id !== id),
    }));
  };

  const stepPeriod = (dir: -1 | 1) => {
    const dt = parseLocalDateKey(cursorDate);
    if (view === 'day') {
      setCursorDate(addDays(cursorDate, dir));
    } else if (view === 'week') {
      setCursorDate(addDays(cursorDate, dir * 7));
    } else if (view === 'month') {
      dt.setMonth(dt.getMonth() + dir);
      setCursorDate(toLocalDateKey(dt));
    } else {
      dt.setFullYear(dt.getFullYear() + dir);
      setCursorDate(toLocalDateKey(dt));
    }
  };

  // Month grid helper
  const year = cursorObj.getFullYear();
  const month = cursorObj.getMonth();
  const firstOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset =
    user.firstDayOfWeek === 'monday' ? (firstOfMonth + 6) % 7 : firstOfMonth;
  const weekdayHeaders = Array.from({ length: 7 }, (_, i) => {
    const base = new Date(2024, 0, user.firstDayOfWeek === 'monday' ? 1 + i : i);
    return base.toLocaleDateString(locale, { weekday: 'short' });
  });

  // Week grid helper
  const weekStartDate = (() => {
    const day = cursorObj.getDay();
    const diff = user.firstDayOfWeek === 'monday' ? (day + 6) % 7 : day;
    return addDays(cursorDate, -diff);
  })();
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStartDate, i));

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-2.5">
          {showDoodles && <CloudDoodle size={34} className="shrink-0" />}
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {t('calendar.title')}
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {view === 'year'
                ? year
                : view === 'day'
                  ? formatDateByPreference(cursorDate, user.dateFormat)
                  : cursorObj.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {holidaysSupported ? (
            <button
              type="button"
              onClick={() => setShowCountryHolidays((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                showCountryHolidays
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
              }`}
              title={`Toggle ${user.country} public holidays`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>
                {user.country} · {t('calendar.holidays')} ({countryHolidays.length})
              </span>
            </button>
          ) : (
            <span className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--ink-muted)]">
              + {t('calendar.newEvent')}
            </span>
          )}
          <button
            type="button"
            disabled={(planner.calendarEvents ?? []).length === 0}
            onClick={() =>
              downloadIcsFile('my-little-daybook-schedule.ics', planner.calendarEvents ?? [], 'My Little Daybook')
            }
            title={tx('Download all scheduled events (.ics) for phone calendar', 'Unduh semua jadwal penting (.ics) ke kalender HP')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] transition hover:bg-[var(--bg-soft)] disabled:opacity-45"
          >
            <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{tx('Export .ics', 'Unduh .ics')}</span>
          </button>
          {/* View Tabs */}
          <div className="inline-flex rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-1">
            {(['month', 'week', 'day', 'year'] as CalendarView[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  view === v
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {t(`calendar.${v}`)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => stepPeriod(-1)}
              aria-label="Previous period"
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCursorDate(todayKey)}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
            >
              {t('common.today')}
            </button>
            <button
              type="button"
              onClick={() => stepPeriod(1)}
              aria-label="Next period"
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => openNewEvent(cursorDate)}
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white hover:opacity-95"
          >
            <Plus className="h-3.5 w-3.5" /> {t('calendar.newEvent')}
          </button>
        </div>
      </div>

      {/* MONTHLY VIEW */}
      {view === 'month' && (
        <div className="space-y-5">
          <StationeryCard className="p-2.5 sm:p-4 lg:p-5">
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-[var(--ink-muted)] sm:gap-2">
              {weekdayHeaders.map((h) => (
                <div key={h} className="py-1.5">
                  {h}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {Array.from({ length: startOffset }).map((_, i) => (
                <div
                  key={`pad-${i}`}
                  className="min-h-[76px] rounded-xl border border-transparent bg-[var(--bg-page)]/45 sm:min-h-[92px] sm:rounded-2xl lg:min-h-[112px]"
                />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const dayEvents = getEventsForDate(dKey);
                const extra = dayExtras[dKey];
                const isSelected = dKey === cursorDate;
                const isToday = dKey === todayKey;
                const maxPills = extra?.photoDataUrl ? 2 : 3;

                return (
                  <div
                    key={dKey}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setCursorDate(dKey);
                      setPhotoError(null);
                      setDayDetailOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCursorDate(dKey);
                        setPhotoError(null);
                        setDayDetailOpen(true);
                      }
                    }}
                    className={`group relative flex min-h-[76px] cursor-pointer flex-col items-stretch overflow-hidden rounded-xl border p-1 text-left transition sm:min-h-[92px] sm:rounded-2xl sm:p-2 lg:min-h-[112px] ${
                      isToday
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)]/70 ring-1 ring-[var(--accent-primary)]/35'
                        : isSelected
                          ? 'border-[var(--accent-primary)]/80 bg-[var(--bg-soft)]/45'
                          : 'border-[var(--border-paper)] bg-[var(--bg-paper)] hover:bg-[var(--bg-soft)]/40'
                    }`}
                  >
                    {/* Top row: Date number (left) + Quick Icon button (right) */}
                    <div className="flex min-w-0 items-center justify-between gap-0.5 sm:gap-1">
                      <span
                        className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold sm:h-6 sm:w-6 sm:text-xs ${
                          isToday
                            ? 'bg-[var(--accent-primary)] text-white shadow-2xs'
                            : 'text-[var(--ink-primary)]'
                        }`}
                      >
                        {dayNum}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIconPickerDate(dKey);
                        }}
                        aria-label={tx(`Choose icon for ${dKey}`, `Pilih ikon tanggal ${dKey}`)}
                        title={tx('Pick day icon', 'Pilih ikon tanggal')}
                        className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition sm:h-6 sm:w-6 ${
                          extra?.icon
                            ? 'bg-[var(--bg-card)]/80 text-xs leading-none shadow-2xs hover:scale-110 sm:text-base'
                            : 'text-[var(--ink-muted)] opacity-35 hover:bg-[var(--bg-card)] hover:opacity-100 group-hover:opacity-75'
                        }`}
                      >
                        {extra?.icon ? (
                          <span>{extra.icon}</span>
                        ) : (
                          <SmilePlus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        )}
                      </button>
                    </div>

                    {/* Event Pills (max 2-3 compact lines + "+X lainnya") */}
                    <div
                      className={`mt-1 w-full space-y-0.5 ${
                        extra?.photoDataUrl ? 'pr-7 sm:pr-9' : ''
                      }`}
                    >
                      {dayEvents.slice(0, maxPills).map((ev) => (
                        <div
                          key={ev.id}
                          className="truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-[#3A2E32]"
                          style={{ backgroundColor: ev.color }}
                          title={ev.title}
                        >
                          {ev.title}
                        </div>
                      ))}
                      {dayEvents.length > maxPills && (
                        <div className="px-0.5 text-[10px] font-bold text-[var(--ink-muted)]">
                          +{dayEvents.length - maxPills} {tx('more', 'lainnya')}
                        </div>
                      )}
                    </div>

                    {/* Optional Small Photo Thumbnail in Bottom-Right */}
                    {extra?.photoDataUrl && (
                      <img
                        src={extra.photoDataUrl}
                        alt=""
                        loading="lazy"
                        className="pointer-events-none absolute right-1.5 bottom-1.5 h-6 w-6 rounded-lg border border-white/80 object-cover shadow-xs sm:h-8 sm:w-8"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </StationeryCard>

          {/* Selected Day Agenda */}
          <StationeryCard washi>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {showDoodles && <FlowerDoodle size={20} />}
                <div>
                  <h2 className="font-round text-sm font-bold text-[var(--ink-primary)]">
                    {formatDateByPreference(cursorDate, user.dateFormat)}
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {cursorObj.toLocaleDateString(locale, { weekday: 'long' })}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openNewEvent(cursorDate)}
                className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
              >
                + {t('common.add')}
              </button>
            </div>

            {selectedDayEvents.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-4 text-center text-xs text-[var(--ink-muted)]">
                {tx('No events on this day.', 'Belum ada acara di hari ini.')}
              </p>
            ) : (
              <div className="space-y-2">
                {selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-3 w-3 rounded-full shrink-0"
                          style={{ backgroundColor: ev.color }}
                        />
                        <span className="truncate text-xs font-bold text-[var(--ink-primary)]">
                          {ev.title}
                        </span>
                      </div>
                      {ev.id.startsWith('hol-') ? (
                        <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          {tx('Public', 'Libur Nasional')}
                        </span>
                      ) : (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditEvent(ev)}
                            aria-label="Edit event"
                            className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEvent(ev.id)}
                            aria-label="Delete event"
                            className="rounded p-1 text-[var(--ink-muted)] hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
                      <span>
                        {language === 'id'
                          ? (EVENT_CATEGORIES.find((c) => c.id === ev.category)?.idLabel ?? ev.category)
                          : (EVENT_CATEGORIES.find((c) => c.id === ev.category)?.label ?? ev.category)}
                      </span>
                      <span>· {ev.allDay ? tx('All day', 'Seharian') : `${ev.startTime}–${ev.endTime}`}</span>
                      {ev.recurrence !== 'none' && (
                        <span className="inline-flex items-center gap-0.5">
                          <Repeat className="h-3 w-3" /> {ev.recurrence}
                        </span>
                      )}
                      {ev.reminderMinutes !== undefined && (
                        <span className="inline-flex items-center gap-0.5">
                          <Bell className="h-3 w-3" /> {ev.reminderMinutes}m
                        </span>
                      )}
                    </div>
                    {ev.notes && (
                      <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{ev.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </StationeryCard>
        </div>
      )}

      {/* WEEKLY VIEW */}
      {view === 'week' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {weekDays.map((dKey) => {
            const dt = parseLocalDateKey(dKey);
            const dayEvents = getEventsForDate(dKey);
            const isToday = dKey === todayKey;
            return (
              <StationeryCard key={dKey} className="flex flex-col justify-between p-3.5">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                        {dt.toLocaleDateString(locale, { weekday: 'short' })}
                      </div>
                      <div
                        className={`text-sm font-extrabold ${
                          isToday ? 'text-[var(--accent-primary)]' : 'text-[var(--ink-primary)]'
                        }`}
                      >
                        {dt.getDate()} {dt.toLocaleDateString(locale, { month: 'short' })}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openNewEvent(dKey)}
                      aria-label={`Add event on ${dKey}`}
                      className="rounded-lg border border-[var(--border-paper)] p-1 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {dayEvents.length === 0 ? (
                      <p className="text-[11px] text-[var(--ink-muted)]">
                        {tx('Quiet day', 'Hari tenang')}
                      </p>
                    ) : (
                      dayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => openEditEvent(ev)}
                          className="w-full rounded-xl p-2 text-left text-[11px] font-bold text-[var(--ink-primary)]"
                          style={{ backgroundColor: ev.color }}
                        >
                          <div className="truncate">{ev.title}</div>
                          <div className="text-[10px] font-normal opacity-80">
                            {ev.allDay ? tx('All day', 'Seharian') : ev.startTime}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </StationeryCard>
            );
          })}
        </div>
      )}

      {/* DAILY VIEW */}
      {view === 'day' && (
        <StationeryCard washi>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {showDoodles && <StarDoodle size={24} />}
              <h2 className="font-round text-lg font-bold text-[var(--ink-primary)]">
                {cursorObj.toLocaleDateString(locale, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openNewEvent(cursorDate)}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> {tx('Add Event', 'Tambah Acara')}
            </button>
          </div>
          {selectedDayEvents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-8 text-center text-xs text-[var(--ink-muted)]">
              {tx('Nothing scheduled on this day yet.', 'Belum ada jadwal di hari ini.')}
            </div>
          ) : (
            <div className="space-y-2.5">
              {selectedDayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-8 w-2 rounded-full"
                      style={{ backgroundColor: ev.color }}
                    />
                    <div>
                      <div className="text-sm font-bold text-[var(--ink-primary)]">{ev.title}</div>
                      <div className="text-xs text-[var(--ink-secondary)]">
                        {ev.allDay ? tx('All day', 'Seharian') : `${ev.startTime} – ${ev.endTime}`} ·{' '}
                        <span>
                          {language === 'id'
                            ? (EVENT_CATEGORIES.find((c) => c.id === ev.category)?.idLabel ?? ev.category)
                            : (EVENT_CATEGORIES.find((c) => c.id === ev.category)?.label ?? ev.category)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditEvent(ev)}
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEvent(ev.id)}
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </StationeryCard>
      )}

      {/* YEARLY VIEW */}
      {view === 'year' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }).map((_, mIdx) => {
            const firstDay = new Date(year, mIdx, 1).getDay();
            const totalDays = new Date(year, mIdx + 1, 0).getDate();
            const offset = user.firstDayOfWeek === 'monday' ? (firstDay + 6) % 7 : firstDay;
            const monthName = new Date(year, mIdx, 1).toLocaleDateString(locale, { month: 'long' });

            return (
              <StationeryCard key={mIdx} className="p-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setCursorDate(`${year}-${String(mIdx + 1).padStart(2, '0')}-01`);
                    setView('month');
                  }}
                  className="mb-2 font-round text-sm font-bold text-[var(--ink-primary)] hover:text-[var(--accent-primary)]"
                >
                  {monthName}
                </button>
                <div className="grid grid-cols-7 gap-0.5 text-center text-[10px]">
                  {Array.from({ length: offset }).map((_, i) => (
                    <div key={`p-${i}`} />
                  ))}
                  {Array.from({ length: totalDays }).map((_, dIdx) => {
                    const dNum = dIdx + 1;
                    const key = `${year}-${String(mIdx + 1).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`;
                    const hasEvents = getEventsForDate(key).length > 0;
                    const isToday = key === todayKey;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setCursorDate(key);
                          setView('day');
                        }}
                        className={`flex h-6 items-center justify-center rounded-full font-semibold ${
                          isToday
                            ? 'bg-[var(--accent-primary)] text-white'
                            : hasEvents
                              ? 'bg-[var(--accent-primary-soft)] text-[var(--ink-primary)] font-bold'
                              : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                        }`}
                      >
                        {dNum}
                      </button>
                    );
                  })}
                </div>
              </StationeryCard>
            );
          })}
        </div>
      )}

      {/* Event Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit Calendar Event' : 'New Calendar Event'}
            className="paper-card w-full max-w-md p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {editingId ? tx('Edit Event', 'Edit Acara') : tx('New Calendar Event', 'Acara Kalender Baru')}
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

            <form onSubmit={saveEvent} className="space-y-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={tx('Event title...', 'Judul acara...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Date', 'Tanggal')}
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Category', 'Kategori')}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const cat = e.target.value as CalendarEventCategory;
                      setCategory(cat);
                      const found = EVENT_CATEGORIES.find((c) => c.id === cat);
                      if (found) setColor(found.color);
                    }}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {language === 'id' ? c.idLabel : c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-secondary)]">
                <input
                  type="checkbox"
                  checked={allDay}
                  onChange={(e) => setAllDay(e.target.checked)}
                />
                {tx('All-day event', 'Acara seharian')}
              </label>

              {!allDay && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                      {tx('Start Time', 'Waktu Mulai')}
                    </label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                      {tx('End Time', 'Waktu Selesai')}
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Repeat', 'Ulangi')}
                  </label>
                  <select
                    value={recurrence}
                    onChange={(e) => setRecurrence(e.target.value as RecurrenceRule)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  >
                    <option value="none">{tx('Does not repeat', 'Tidak berulang')}</option>
                    <option value="daily">{tx('Daily', 'Harian')}</option>
                    <option value="weekly">{tx('Weekly', 'Mingguan')}</option>
                    <option value="monthly">{tx('Monthly', 'Bulanan')}</option>
                    <option value="yearly">{tx('Yearly', 'Tahunan')}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Reminder', 'Pengingat')}
                  </label>
                  <select
                    value={reminderMinutes}
                    onChange={(e) => setReminderMinutes(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  >
                    <option value="">{tx('No reminder', 'Tanpa pengingat')}</option>
                    <option value="0">{tx('At time of event', 'Saat acara dimulai')}</option>
                    <option value="15">{tx('15 minutes before', '15 menit sebelumnya')}</option>
                    <option value="30">{tx('30 minutes before', '30 menit sebelumnya')}</option>
                    <option value="60">{tx('1 hour before', '1 jam sebelumnya')}</option>
                  </select>
                </div>
              </div>

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={tx('Notes (optional)...', 'Catatan (opsional)...')}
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
                  {editingId ? tx('Save Changes', 'Simpan Perubahan') : tx('Create Event', 'Buat Acara')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Icon Picker Modal */}
      {iconPickerDate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setIconPickerDate(null)}
        >
          <div
            className="paper-card w-full max-w-xs p-4 sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="font-hand text-xl font-bold text-[var(--ink-primary)]">
                  {tx('Pick a Day Icon', 'Pilih Ikon Tanggal')}
                </h3>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  {formatDateByPreference(iconPickerDate, user.dateFormat)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIconPickerDate(null)}
                aria-label="Close icon picker"
                className="rounded-full border border-[var(--border-paper)] p-1 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {DAY_ICONS.map((emoji) => {
                const isSelectedIcon = dayExtras[iconPickerDate]?.icon === emoji;
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      updateDayExtra(iconPickerDate, { icon: emoji });
                      setIconPickerDate(null);
                    }}
                    className={`flex h-11 items-center justify-center rounded-xl border text-xl transition hover:scale-105 ${
                      isSelectedIcon
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)] ring-2 ring-[var(--accent-primary)]/30'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper)] hover:bg-[var(--bg-soft)]/60'
                    }`}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>

            {dayExtras[iconPickerDate]?.icon && (
              <button
                type="button"
                onClick={() => {
                  updateDayExtra(iconPickerDate, { icon: undefined });
                  setIconPickerDate(null);
                }}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{tx('Remove Icon', 'Hapus Ikon')}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Day Detail Modal */}
      {dayDetailOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setDayDetailOpen(false)}
        >
          <div
            className="paper-card max-h-[88vh] w-full max-w-lg overflow-y-auto p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {dayExtras[cursorDate]?.icon && (
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-xl">
                    {dayExtras[cursorDate]?.icon}
                  </span>
                )}
                <div>
                  <h2 className="font-hand text-2xl font-bold leading-none text-[var(--ink-primary)]">
                    {formatDateByPreference(cursorDate, user.dateFormat)}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-[var(--ink-muted)]">
                    {cursorObj.toLocaleDateString(locale, { weekday: 'long' })}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDayDetailOpen(false)}
                aria-label="Close day detail"
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Day Icon Section */}
            <div className="mb-4 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--ink-secondary)]">
                  {tx('Day Icon', 'Ikon Tanggal')}
                </span>
                {dayExtras[cursorDate]?.icon && (
                  <button
                    type="button"
                    onClick={() => updateDayExtra(cursorDate, { icon: undefined })}
                    className="text-[11px] font-bold text-rose-600 hover:underline"
                  >
                    {tx('Remove Icon', 'Hapus Ikon')}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DAY_ICONS.map((emoji) => {
                  const active = dayExtras[cursorDate]?.icon === emoji;
                  return (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => updateDayExtra(cursorDate, { icon: emoji })}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border text-base transition ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)] ring-2 ring-[var(--accent-primary)]/30'
                          : 'border-[var(--border-paper)] bg-[var(--bg-card)] hover:scale-105'
                      }`}
                    >
                      {emoji}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Small Photo Section */}
            <div className="mb-4 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--ink-secondary)]">
                  {tx('Small Photo (Optional)', 'Foto Kecil (Opsional)')}
                </span>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]">
                    <ImagePlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    <span>
                      {dayExtras[cursorDate]?.photoDataUrl
                        ? tx('Replace Photo', 'Ganti Foto')
                        : tx('Add Small Photo', 'Tambahkan Foto Kecil')}
                    </span>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleDayPhotoSelect(cursorDate, e)}
                      className="sr-only"
                    />
                  </label>
                  {dayExtras[cursorDate]?.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateDayExtra(cursorDate, { photoDataUrl: undefined })}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{tx('Delete', 'Hapus Foto')}</span>
                    </button>
                  )}
                </div>
              </div>
              {photoError && (
                <p className="mt-2 text-xs font-semibold text-rose-600">{photoError}</p>
              )}
              {dayExtras[cursorDate]?.photoDataUrl && (
                <div className="mt-2.5 flex items-center gap-3">
                  <img
                    src={dayExtras[cursorDate]?.photoDataUrl}
                    alt=""
                    className="h-16 w-16 rounded-xl border border-[var(--border-paper)] object-cover shadow-xs"
                  />
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {tx(
                      'Displayed as a small rounded thumbnail in the monthly cell.',
                      'Ditampilkan sebagai thumbnail kecil di sudut bawah kotak tanggal.',
                    )}
                  </p>
                </div>
              )}
            </div>

            {/* Day Events Section */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--ink-secondary)]">
                  {tx('Events on This Day', 'Agenda Hari Ini')} ({selectedDayEvents.length})
                </span>
                <button
                  type="button"
                  onClick={() => openNewEvent(cursorDate)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{tx('Add Event', 'Tambah Agenda')}</span>
                </button>
              </div>

              {selectedDayEvents.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-4 text-center text-xs text-[var(--ink-muted)]">
                  {tx('No events on this day.', 'Belum ada agenda di hari ini.')}
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedDayEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: ev.color }}
                          />
                          <span className="truncate text-xs font-bold text-[var(--ink-primary)]">
                            {ev.title}
                          </span>
                        </div>
                        {ev.id.startsWith('hol-') ? (
                          <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            {tx('Public', 'Libur Nasional')}
                          </span>
                        ) : (
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                downloadIcsFile(
                                  `${ev.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'event'}.ics`,
                                  [ev],
                                  'My Little Daybook',
                                )
                              }
                              aria-label="Download .ics"
                              title={tx('Save to phone calendar (.ics)', 'Simpan ke kalender HP (.ics)')}
                              className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--accent-primary)]"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditEvent(ev)}
                              aria-label="Edit event"
                              className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteEvent(ev.id)}
                              aria-label="Delete event"
                              className="rounded p-1 text-[var(--ink-muted)] hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
                        <span>
                          {language === 'id'
                            ? (EVENT_CATEGORIES.find((c) => c.id === ev.category)?.idLabel ??
                              ev.category)
                            : (EVENT_CATEGORIES.find((c) => c.id === ev.category)?.label ??
                              ev.category)}
                        </span>
                        <span>
                          · {ev.allDay ? tx('All day', 'Seharian') : `${ev.startTime}–${ev.endTime}`}
                        </span>
                      </div>
                      {ev.notes && (
                        <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{ev.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
