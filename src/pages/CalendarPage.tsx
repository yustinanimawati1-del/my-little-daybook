import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Globe,
  Plus,
  Repeat,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { fetchCountryHolidays } from '../services/holidayService';
import type { CalendarEvent, CalendarEventCategory, RecurrenceRule } from '../types';
import {
  addDays,
  formatDateByPreference,
  occursOnDate,
  parseLocalDateKey,
  toLocalDateKey,
} from '../utils/dateUtils';
import { CloudDoodle, FlowerDoodle, StarDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';
import { PageIllustration } from '../components/ui/PageIllustration';

type CalendarView = 'month' | 'week' | 'day' | 'year';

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
  const events = showCountryHolidays ? [...userEvents, ...countryHolidays] : userEvents;
  const todayKey = toLocalDateKey(new Date());
  const showDoodles = user.showDoodles;

  const getEventsForDate = (dateKey: string) =>
    events.filter((ev) => occursOnDate(ev.date, dateKey, ev.recurrence));

  const selectedDayEvents = useMemo(
    () => getEventsForDate(cursorDate),
    [events, cursorDate],
  );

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
          <PageIllustration
            page="calendar"
            alt={t('calendar.title')}
            fallback={<CloudDoodle size={34} className="shrink-0" />}
          />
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
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <StationeryCard className="lg:col-span-2">
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[var(--ink-muted)]">
              {weekdayHeaders.map((h) => (
                <div key={h} className="py-1.5">
                  {h}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: startOffset }).map((_, i) => (
                <div key={`pad-${i}`} className="min-h-[68px] rounded-xl bg-[var(--bg-page)]/50" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const dayEvents = getEventsForDate(dKey);
                const isSelected = dKey === cursorDate;
                const isToday = dKey === todayKey;

                return (
                  <button
                    key={dKey}
                    type="button"
                    onClick={() => setCursorDate(dKey)}
                    className={`flex min-h-[68px] flex-col items-start rounded-xl border p-1.5 text-left transition ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)]'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper)] hover:bg-[var(--bg-soft)]/50'
                    }`}
                  >
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                        isToday
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {dayNum}
                    </span>
                    <div className="mt-1 w-full space-y-0.5">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <div
                          key={ev.id}
                          className="truncate rounded px-1 py-0.5 text-[10px] font-semibold text-[var(--ink-primary)]"
                          style={{ backgroundColor: ev.color }}
                        >
                          {ev.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[10px] font-bold text-[var(--ink-muted)]">
                          +{dayEvents.length - 2} {tx('more', 'lainnya')}
                        </div>
                      )}
                    </div>
                  </button>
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
    </div>
  );
};
