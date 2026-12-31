import React, { useMemo, useRef, useState } from 'react';
import {
  CalendarRange,
  CheckSquare,
  Coins,
  ExternalLink,
  Globe,
  ImagePlus,
  MapPin,
  Plane,
  Plus,
  Square,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../data/countries';
import type { TravelStatus, TravelTrip, TravelWorldPlace } from '../types';
import { formatDateByPreference, parseLocalDateKey, toLocalDateKey } from '../utils/dateUtils';
import { StationeryCard } from '../components/ui/StationeryCard';

type TripTab = 'plans' | 'packing' | 'tickets' | 'money';

async function compressCoverPhoto(file: File, maxWidth = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(1, img.width));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.76));
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function googleMapsUrl(location: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.trim())}`;
}

function getCountdownBadge(
  startDate: string,
  endDate: string,
  status: TravelStatus,
  isId: boolean,
): { label: string; tone: 'upcoming' | 'ongoing' | 'done' | 'empty' } {
  if (status === 'completed') {
    return { label: isId ? 'Selesai' : 'Completed', tone: 'done' };
  }
  if (!startDate || !endDate) {
    return { label: isId ? 'Tentukan tanggal' : 'Set dates', tone: 'empty' };
  }
  const today = parseLocalDateKey(toLocalDateKey(new Date()));
  const start = parseLocalDateKey(startDate);
  const end = parseLocalDateKey(endDate);
  if (today.getTime() >= start.getTime() && today.getTime() <= end.getTime()) {
    return { label: isId ? 'Sedang berlangsung!' : 'Ongoing!', tone: 'ongoing' };
  }
  if (today.getTime() > end.getTime()) {
    return { label: isId ? 'Selesai' : 'Completed', tone: 'done' };
  }
  const diffDays = Math.round((start.getTime() - today.getTime()) / 86400000);
  return {
    label: isId ? `${diffDays} hari lagi` : `In ${diffDays} days`,
    tone: 'upcoming',
  };
}

export const TravelPlannerPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const trips = planner.travelTrips ?? [];
  const worldPlaces = planner.travelWorldPlaces ?? [];

  // Add Trip form state
  const [destination, setDestination] = useState('');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState(() => toLocalDateKey(new Date()));
  const [endDate, setEndDate] = useState(() => toLocalDateKey(new Date()));
  const [status, setStatus] = useState<TravelStatus>('dream');
  const [estimatedBudget, setEstimatedBudget] = useState('0');
  const [coverUrl, setCoverUrl] = useState('');
  const formPhotoRef = useRef<HTMLInputElement | null>(null);

  // Per-trip tab & drafts
  const [activeTripTab, setActiveTripTab] = useState<Record<string, TripTab>>({});
  const [newDayPlan, setNewDayPlan] = useState<
    Record<string, { day: string; time: string; activity: string; location: string }>
  >({});
  const [newPackItem, setNewPackItem] = useState<Record<string, string>>({});
  const [newTicket, setNewTicket] = useState<
    Record<string, { serviceName: string; dateTime: string; bookingCode: string }>
  >({});
  const [newExpense, setNewExpense] = useState<Record<string, { title: string; amount: string }>>(
    {},
  );
  const [editingCoverTripId, setEditingCoverTripId] = useState<string | null>(null);
  const [coverUrlDraft, setCoverUrlDraft] = useState('');
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  // My World state
  const [placeName, setPlaceName] = useState('');
  const [placeStatus, setPlaceStatus] = useState<'visited' | 'wishlist'>('visited');

  const visitedCount = useMemo(
    () => worldPlaces.filter((p) => p.status === 'visited').length,
    [worldPlaces],
  );

  if (!user) return null;

  const updateTrip = (tripId: string, updater: (t: TravelTrip) => TravelTrip) => {
    updatePlanner((prev) => ({
      ...prev,
      travelTrips: (prev.travelTrips ?? []).map((t) => (t.id === tripId ? updater(t) : t)),
    }));
  };

  const handleFormPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressCoverPhoto(file, 640);
      setCoverUrl(compressed);
    } finally {
      if (formPhotoRef.current) formPhotoRef.current.value = '';
    }
  };

  const handleTripPhotoUpload = async (
    tripId: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressCoverPhoto(file, 640);
      setFailedCovers((prev) => ({ ...prev, [tripId]: false }));
      updateTrip(tripId, (t) => ({ ...t, coverImageUrl: compressed }));
      setEditingCoverTripId(null);
    } finally {
      e.target.value = '';
    }
  };

  const handleAddTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;
    const newTrip: TravelTrip = {
      id: `trip-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      destination: destination.trim(),
      location: location.trim() || undefined,
      startDate,
      endDate,
      status,
      estimatedBudget: Math.max(0, Number(estimatedBudget) || 0),
      coverImageUrl: coverUrl.trim() || undefined,
      dayPlans: [],
      packingList: [],
      tickets: [],
      expenses: [],
    };
    updatePlanner((prev) => ({
      ...prev,
      travelTrips: [newTrip, ...(prev.travelTrips ?? [])],
    }));
    setDestination('');
    setLocation('');
    setEstimatedBudget('0');
    setCoverUrl('');
  };

  const handleDeleteTrip = (tripId: string) => {
    updatePlanner((prev) => ({
      ...prev,
      travelTrips: (prev.travelTrips ?? []).filter((t) => t.id !== tripId),
    }));
  };

  const handleAddWorldPlace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!placeName.trim()) return;
    const newPlace: TravelWorldPlace = {
      id: `wp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: placeName.trim(),
      status: placeStatus,
    };
    updatePlanner((prev) => ({
      ...prev,
      travelWorldPlaces: [newPlace, ...(prev.travelWorldPlaces ?? [])],
    }));
    setPlaceName('');
  };

  const toggleWorldPlace = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      travelWorldPlaces: (prev.travelWorldPlaces ?? []).map((p) =>
        p.id === id ? { ...p, status: p.status === 'visited' ? 'wishlist' : 'visited' } : p,
      ),
    }));
  };

  const deleteWorldPlace = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      travelWorldPlaces: (prev.travelWorldPlaces ?? []).filter((p) => p.id !== id),
    }));
  };

  const statusLabel = (s: TravelStatus) => {
    if (s === 'dream') return isId ? 'Impian' : 'Dream';
    if (s === 'planned') return isId ? 'Terjadwal' : 'Planned';
    return isId ? 'Selesai' : 'Completed';
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
            <Plane className="h-5 w-5" strokeWidth={1.7} />
          </div>
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {isId ? 'Travel' : 'Travel Planner'}
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Kartu perjalanan bergambar, peta Google Maps, packing list, tiket, & budget.'
                : 'Visual trip cards, Google Maps links, day plans, packing list, tickets & budget.'}
            </p>
          </div>
        </div>
      </div>

      {/* Add Trip Form */}
      <StationeryCard>
        <form onSubmit={handleAddTrip} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder={isId ? 'Destinasi (mis. Paris, France)' : 'Destination (e.g. Paris, France)'}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={
                isId ? 'Lokasi Google Maps (opsional)' : 'Google Maps location (optional)'
              }
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
            />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TravelStatus)}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
            >
              <option value="dream">{isId ? 'Impian' : 'Dream'}</option>
              <option value="planned">{isId ? 'Terjadwal' : 'Planned'}</option>
              <option value="completed">{isId ? 'Selesai' : 'Completed'}</option>
            </select>

            <div className="flex items-center gap-2">
              <span className="shrink-0 text-xs font-semibold text-[var(--ink-secondary)]">
                {isId ? 'Budget:' : 'Budget:'}
              </span>
              <input
                type="number"
                min={0}
                value={estimatedBudget}
                onChange={(e) => setEstimatedBudget(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:col-span-2">
              <input
                type="text"
                value={coverUrl.startsWith('data:') ? '' : coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder={
                  coverUrl.startsWith('data:')
                    ? isId
                      ? 'Foto sampul siap (terkompresi)'
                      : 'Compressed cover photo ready'
                    : isId
                      ? 'Tempel URL foto sampul (opsional)'
                      : 'Paste cover image URL (optional)'
                }
                className="min-w-[140px] flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)]"
              />
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]">
                <ImagePlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>{isId ? 'Upload' : 'Upload'}</span>
                <input
                  ref={formPhotoRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleFormPhotoUpload(e)}
                  className="sr-only"
                />
              </label>
              <button
                type="submit"
                disabled={!destination.trim()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>{isId ? 'Tambah' : 'Add Trip'}</span>
              </button>
            </div>
          </div>
        </form>
      </StationeryCard>

      {/* Trips List */}
      {trips.length === 0 ? (
        <StationeryCard>
          <div className="py-10 text-center">
            <Plane className="mx-auto h-9 w-9 text-[var(--ink-muted)]" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
              {isId ? 'Belum ada rencana perjalanan' : 'No trips planned yet'}
            </p>
          </div>
        </StationeryCard>
      ) : (
        <div className="space-y-5">
          {trips.map((trip) => {
            const tab = activeTripTab[trip.id] ?? 'plans';
            const spent = trip.expenses.reduce((s, e) => s + e.amount, 0);
            const remaining = trip.estimatedBudget - spent;
            const badge = getCountdownBadge(trip.startDate, trip.endDate, trip.status, isId);
            const tickets = trip.tickets ?? [];

            const planDraft = newDayPlan[trip.id] ?? {
              day: 'Day 1',
              time: '09:00',
              activity: '',
              location: '',
            };
            const packDraft = newPackItem[trip.id] ?? '';
            const ticketDraft = newTicket[trip.id] ?? {
              serviceName: '',
              dateTime: '',
              bookingCode: '',
            };
            const expDraft = newExpense[trip.id] ?? { title: '', amount: '' };

            return (
              <div key={trip.id} className="paper-card overflow-hidden p-0">
                {/* 1. Hero Cover Image */}
                <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[var(--bg-soft)] via-[var(--accent-primary-soft)] to-[var(--bg-paper)] sm:h-52">
                  {trip.coverImageUrl && !failedCovers[trip.id] ? (
                    <img
                      src={trip.coverImageUrl}
                      alt={trip.destination}
                      loading="lazy"
                      onError={() => setFailedCovers((p) => ({ ...p, [trip.id]: true }))}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[var(--ink-secondary)] opacity-75">
                      <Plane className="h-8 w-8 text-[var(--accent-primary)]" />
                      <span className="font-hand text-xl">{trip.destination}</span>
                    </div>
                  )}

                  {/* Countdown Badge (top-left) */}
                  <span
                    className={`absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm backdrop-blur-xs ${
                      badge.tone === 'ongoing'
                        ? 'bg-emerald-500 text-white'
                        : badge.tone === 'upcoming'
                          ? 'bg-[var(--bg-card)]/90 text-[var(--ink-primary)]'
                          : 'bg-[var(--bg-paper)]/90 text-[var(--ink-secondary)]'
                    }`}
                  >
                    {badge.label}
                  </span>

                  {/* Cover Edit & Delete (top-right) */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCoverTripId(editingCoverTripId === trip.id ? null : trip.id);
                        setCoverUrlDraft(
                          trip.coverImageUrl && !trip.coverImageUrl.startsWith('data:')
                            ? trip.coverImageUrl
                            : '',
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-card)]/90 px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)] shadow-sm backdrop-blur-xs hover:bg-[var(--bg-card)]"
                    >
                      <ImagePlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                      <span>{isId ? 'Foto' : 'Cover'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTrip(trip.id)}
                      aria-label="Delete trip"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-card)]/90 text-[var(--ink-secondary)] shadow-sm hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Inline Cover Editor */}
                {editingCoverTripId === trip.id && (
                  <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-2.5 text-xs">
                    <input
                      type="text"
                      value={coverUrlDraft}
                      onChange={(e) => setCoverUrlDraft(e.target.value)}
                      placeholder={isId ? 'Tempel URL gambar...' : 'Paste image URL...'}
                      className="flex-1 min-w-[160px] rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        updateTrip(trip.id, (t) => ({
                          ...t,
                          coverImageUrl: coverUrlDraft.trim() || undefined,
                        }));
                        setEditingCoverTripId(null);
                      }}
                      className="rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-[11px] font-bold text-white"
                    >
                      {isId ? 'Pakai URL' : 'Save URL'}
                    </button>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--ink-primary)]">
                      <ImagePlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                      <span>{isId ? 'Upload HP' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleTripPhotoUpload(trip.id, e)}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setEditingCoverTripId(null)}
                      className="text-[var(--ink-muted)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <div className="p-4 sm:p-5">
                  {/* Destination Title, Status, Dates & Google Maps */}
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-dashed border-[var(--border-dashed)] pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
                          {trip.destination}
                        </h2>
                        <select
                          value={trip.status}
                          onChange={(e) =>
                            updateTrip(trip.id, (t) => ({
                              ...t,
                              status: e.target.value as TravelStatus,
                            }))
                          }
                          className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink-primary)]"
                        >
                          <option value="dream">{statusLabel('dream')}</option>
                          <option value="planned">{statusLabel('planned')}</option>
                          <option value="completed">{statusLabel('completed')}</option>
                        </select>
                      </div>
                      <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                        {formatDateByPreference(trip.startDate, user.dateFormat)} –{' '}
                        {formatDateByPreference(trip.endDate, user.dateFormat)}
                      </p>
                    </div>

                    {trip.location && (
                      <a
                        href={googleMapsUrl(trip.location)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-[11px] font-bold text-[var(--ink-primary)] transition hover:bg-[var(--bg-soft)]"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                        <span>{isId ? 'Buka di Google Maps' : 'Open in Google Maps'}</span>
                        <ExternalLink className="h-3 w-3 text-[var(--ink-muted)]" />
                      </a>
                    )}
                  </div>

                  {/* 4 Tabs */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'plans', label: 'Day Plans', icon: CalendarRange },
                        { id: 'packing', label: 'Packing List', icon: CheckSquare },
                        { id: 'tickets', label: 'Tickets', icon: Ticket },
                        { id: 'money', label: 'Trip Money', icon: Coins },
                      ] as { id: TripTab; label: string; icon: React.FC<{ className?: string }> }[]
                    ).map((tb) => {
                      const Icon = tb.icon;
                      const active = tab === tb.id;
                      return (
                        <button
                          key={tb.id}
                          type="button"
                          onClick={() => setActiveTripTab((p) => ({ ...p, [trip.id]: tb.id }))}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                              : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{tb.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* TAB 1: Day Plans */}
                  {tab === 'plans' && (
                    <div className="mt-3 space-y-2.5">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-6">
                        <input
                          type="text"
                          value={planDraft.day}
                          onChange={(e) =>
                            setNewDayPlan((p) => ({
                              ...p,
                              [trip.id]: { ...planDraft, day: e.target.value },
                            }))
                          }
                          placeholder="Day 1"
                          className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)]"
                        />
                        <input
                          type="text"
                          value={planDraft.time}
                          onChange={(e) =>
                            setNewDayPlan((p) => ({
                              ...p,
                              [trip.id]: { ...planDraft, time: e.target.value },
                            }))
                          }
                          placeholder="09:00"
                          className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
                        />
                        <input
                          type="text"
                          value={planDraft.activity}
                          onChange={(e) =>
                            setNewDayPlan((p) => ({
                              ...p,
                              [trip.id]: { ...planDraft, activity: e.target.value },
                            }))
                          }
                          placeholder={isId ? 'Kegiatan...' : 'Activity...'}
                          className="sm:col-span-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
                        />
                        <input
                          type="text"
                          value={planDraft.location}
                          onChange={(e) =>
                            setNewDayPlan((p) => ({
                              ...p,
                              [trip.id]: { ...planDraft, location: e.target.value },
                            }))
                          }
                          placeholder={isId ? 'Lokasi (opsional)' : 'Location (opt.)'}
                          className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!planDraft.activity.trim()) return;
                            updateTrip(trip.id, (t) => ({
                              ...t,
                              dayPlans: [
                                ...t.dayPlans,
                                {
                                  id: `dp-${Date.now()}`,
                                  dayLabel: planDraft.day.trim() || 'Day 1',
                                  time: planDraft.time.trim() || undefined,
                                  activity: planDraft.activity.trim(),
                                  location: planDraft.location.trim() || undefined,
                                },
                              ],
                            }));
                            setNewDayPlan((p) => ({
                              ...p,
                              [trip.id]: {
                                day: planDraft.day,
                                time: '12:00',
                                activity: '',
                                location: '',
                              },
                            }));
                          }}
                          className="rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          {isId ? 'Tambah' : 'Add'}
                        </button>
                      </div>

                      {trip.dayPlans.length === 0 ? (
                        <p className="text-xs text-[var(--ink-muted)]">
                          {isId ? 'Belum ada rencana harian.' : 'No day plans yet.'}
                        </p>
                      ) : (
                        <ul className="space-y-1.5">
                          {trip.dayPlans.map((dp) => (
                            <li
                              key={dp.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
                            >
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded-md bg-[var(--bg-soft)] px-2 py-0.5 font-bold text-[var(--ink-primary)]">
                                  {dp.dayLabel}
                                  {dp.time ? ` · ${dp.time}` : ''}
                                </span>
                                <span className="font-medium text-[var(--ink-primary)]">
                                  {dp.activity}
                                </span>
                                {dp.location && (
                                  <a
                                    href={googleMapsUrl(dp.location)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-primary)] hover:bg-[var(--bg-soft)]"
                                  >
                                    <MapPin className="h-2.5 w-2.5" />
                                    <span>{isId ? 'Buka di Google Maps' : 'Google Maps'}</span>
                                  </a>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  updateTrip(trip.id, (t) => ({
                                    ...t,
                                    dayPlans: t.dayPlans.filter((x) => x.id !== dp.id),
                                  }))
                                }
                                className="text-[var(--ink-muted)] hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {/* TAB 2: Packing List */}
                  {tab === 'packing' && (
                    <div className="mt-3 space-y-2.5">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={packDraft}
                          onChange={(e) =>
                            setNewPackItem((p) => ({ ...p, [trip.id]: e.target.value }))
                          }
                          placeholder={isId ? 'Tambah barang bawaan...' : 'Add packing item...'}
                          className="flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!packDraft.trim()) return;
                            updateTrip(trip.id, (t) => ({
                              ...t,
                              packingList: [
                                ...t.packingList,
                                { id: `pk-${Date.now()}`, name: packDraft.trim(), packed: false },
                              ],
                            }));
                            setNewPackItem((p) => ({ ...p, [trip.id]: '' }));
                          }}
                          className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white"
                        >
                          {isId ? 'Tambah' : 'Add'}
                        </button>
                      </div>
                      {trip.packingList.length === 0 ? (
                        <p className="text-xs text-[var(--ink-muted)]">
                          {isId ? 'Daftar barang bawaan kosong.' : 'Packing list is empty.'}
                        </p>
                      ) : (
                        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                          {trip.packingList.map((pk) => (
                            <li
                              key={pk.id}
                              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  updateTrip(trip.id, (t) => ({
                                    ...t,
                                    packingList: t.packingList.map((x) =>
                                      x.id === pk.id ? { ...x, packed: !x.packed } : x,
                                    ),
                                  }))
                                }
                                className="flex items-center gap-2 text-left"
                              >
                                {pk.packed ? (
                                  <CheckSquare className="h-4 w-4 text-[var(--accent-primary)]" />
                                ) : (
                                  <Square className="h-4 w-4 text-[var(--ink-muted)]" />
                                )}
                                <span
                                  className={
                                    pk.packed
                                      ? 'line-through text-[var(--ink-muted)]'
                                      : 'font-semibold text-[var(--ink-primary)]'
                                  }
                                >
                                  {pk.name}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateTrip(trip.id, (t) => ({
                                    ...t,
                                    packingList: t.packingList.filter((x) => x.id !== pk.id),
                                  }))
                                }
                                className="text-[var(--ink-muted)] hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {/* TAB 3: Tickets */}
                  {tab === 'tickets' && (
                    <div className="mt-3 space-y-2.5">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                        <input
                          type="text"
                          value={ticketDraft.serviceName}
                          onChange={(e) =>
                            setNewTicket((p) => ({
                              ...p,
                              [trip.id]: { ...ticketDraft, serviceName: e.target.value },
                            }))
                          }
                          placeholder={
                            isId ? 'Pesawat / Hotel / Kereta...' : 'Flight / Hotel / Train...'
                          }
                          className="sm:col-span-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
                        />
                        <input
                          type="text"
                          value={ticketDraft.dateTime}
                          onChange={(e) =>
                            setNewTicket((p) => ({
                              ...p,
                              [trip.id]: { ...ticketDraft, dateTime: e.target.value },
                            }))
                          }
                          placeholder={isId ? 'Tgl & Jam' : 'Date & Time'}
                          className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
                        />
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={ticketDraft.bookingCode}
                            onChange={(e) =>
                              setNewTicket((p) => ({
                                ...p,
                                [trip.id]: { ...ticketDraft, bookingCode: e.target.value },
                              }))
                            }
                            placeholder={isId ? 'Kode Booking' : 'Booking Code'}
                            className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 font-mono text-xs text-[var(--ink-primary)]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!ticketDraft.serviceName.trim()) return;
                              updateTrip(trip.id, (t) => ({
                                ...t,
                                tickets: [
                                  ...(t.tickets ?? []),
                                  {
                                    id: `tk-${Date.now()}`,
                                    serviceName: ticketDraft.serviceName.trim(),
                                    dateTime: ticketDraft.dateTime.trim(),
                                    bookingCode: ticketDraft.bookingCode.trim().toUpperCase(),
                                  },
                                ],
                              }));
                              setNewTicket((p) => ({
                                ...p,
                                [trip.id]: { serviceName: '', dateTime: '', bookingCode: '' },
                              }));
                            }}
                            className="shrink-0 rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white"
                          >
                            {isId ? 'Simpan' : 'Add'}
                          </button>
                        </div>
                      </div>

                      {tickets.length === 0 ? (
                        <p className="text-xs text-[var(--ink-muted)]">
                          {isId
                            ? 'Belum ada info tiket atau penginapan.'
                            : 'No tickets or hotel bookings yet.'}
                        </p>
                      ) : (
                        <ul className="space-y-1.5">
                          {tickets.map((tk) => (
                            <li
                              key={tk.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <Ticket className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                                <span className="font-bold text-[var(--ink-primary)]">
                                  {tk.serviceName}
                                </span>
                                {tk.dateTime && (
                                  <span className="text-[var(--ink-secondary)]">
                                    · {tk.dateTime}
                                  </span>
                                )}
                                {tk.bookingCode && (
                                  <code className="rounded-md bg-[var(--bg-soft)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-primary)]">
                                    {tk.bookingCode}
                                  </code>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  updateTrip(trip.id, (t) => ({
                                    ...t,
                                    tickets: (t.tickets ?? []).filter((x) => x.id !== tk.id),
                                  }))
                                }
                                className="text-[var(--ink-muted)] hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {/* TAB 4: Trip Money */}
                  {tab === 'money' && (
                    <div className="mt-3 space-y-2.5">
                      <div className="grid grid-cols-3 gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3 text-xs">
                        <div>
                          <div className="text-[10px] text-[var(--ink-secondary)]">
                            {isId ? 'Estimasi' : 'Budget'}
                          </div>
                          <div className="font-bold text-[var(--ink-primary)]">
                            {formatCurrency(trip.estimatedBudget, user.currency)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[var(--ink-secondary)]">
                            {isId ? 'Terpakai' : 'Spent'}
                          </div>
                          <div className="font-bold text-[var(--ink-primary)]">
                            {formatCurrency(spent, user.currency)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-[var(--ink-secondary)]">
                            {isId ? 'Sisa' : 'Remaining'}
                          </div>
                          <div
                            className={`font-bold ${
                              remaining < 0 ? 'text-rose-600' : 'text-emerald-600'
                            }`}
                          >
                            {formatCurrency(remaining, user.currency)}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={expDraft.title}
                          onChange={(e) =>
                            setNewExpense((p) => ({
                              ...p,
                              [trip.id]: { ...expDraft, title: e.target.value },
                            }))
                          }
                          placeholder={
                            isId ? 'Pengeluaran (mis. Tiket, Hotel)' : 'Expense (e.g. Hotel)'
                          }
                          className="flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
                        />
                        <input
                          type="number"
                          min={0}
                          value={expDraft.amount}
                          onChange={(e) =>
                            setNewExpense((p) => ({
                              ...p,
                              [trip.id]: { ...expDraft, amount: e.target.value },
                            }))
                          }
                          placeholder="0"
                          className="sm:w-32 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const amt = Number(expDraft.amount) || 0;
                            if (!expDraft.title.trim() || amt <= 0) return;
                            updateTrip(trip.id, (t) => ({
                              ...t,
                              expenses: [
                                ...t.expenses,
                                {
                                  id: `te-${Date.now()}`,
                                  title: expDraft.title.trim(),
                                  amount: amt,
                                },
                              ],
                            }));
                            setNewExpense((p) => ({ ...p, [trip.id]: { title: '', amount: '' } }));
                          }}
                          className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white"
                        >
                          {isId ? 'Catat' : 'Add'}
                        </button>
                      </div>

                      {trip.expenses.length > 0 && (
                        <ul className="space-y-1.5">
                          {trip.expenses.map((ex) => (
                            <li
                              key={ex.id}
                              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
                            >
                              <span className="font-semibold text-[var(--ink-primary)]">
                                {ex.title}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-[var(--ink-secondary)]">
                                  {formatCurrency(ex.amount, user.currency)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateTrip(trip.id, (t) => ({
                                      ...t,
                                      expenses: t.expenses.filter((x) => x.id !== ex.id),
                                    }))
                                  }
                                  className="text-[var(--ink-muted)] hover:text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. My World — Negara / Kota yang Sudah Dikunjungi */}
      <StationeryCard>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
              {isId ? 'My World — Negara / Kota' : 'My World — Places Visited'}
            </h2>
          </div>
          <span className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-soft)] px-3 py-0.5 text-xs font-bold text-[var(--ink-primary)]">
            {isId ? `${visitedCount} negara/kota dikunjungi` : `${visitedCount} places visited`}
          </span>
        </div>

        <form onSubmit={handleAddWorldPlace} className="mb-3 flex flex-wrap gap-2">
          <input
            type="text"
            value={placeName}
            onChange={(e) => setPlaceName(e.target.value)}
            placeholder={isId ? 'Nama negara atau kota...' : 'Country or city name...'}
            className="flex-1 min-w-[180px] rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs text-[var(--ink-primary)]"
          />
          <select
            value={placeStatus}
            onChange={(e) => setPlaceStatus(e.target.value as 'visited' | 'wishlist')}
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
          >
            <option value="visited">{isId ? 'Sudah Dikunjungi' : 'Visited'}</option>
            <option value="wishlist">Wishlist</option>
          </select>
          <button
            type="submit"
            disabled={!placeName.trim()}
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isId ? 'Tambah' : 'Add'}</span>
          </button>
        </form>

        {worldPlaces.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)]">
            {isId
              ? 'Tambahkan negara atau kota yang sudah kamu kunjungi maupun wishlist liburanmu.'
              : 'Add countries or cities you have visited or dream of visiting.'}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {worldPlaces.map((wp) => (
              <div
                key={wp.id}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                  wp.status === 'visited'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleWorldPlace(wp.id)}
                  title={isId ? 'Klik untuk ubah status' : 'Click to toggle status'}
                  className="flex items-center gap-1.5"
                >
                  <span>{wp.name}</span>
                  <span className="rounded-full bg-[var(--bg-card)]/80 px-1.5 py-0.2 text-[10px]">
                    {wp.status === 'visited'
                      ? isId
                        ? 'Dikunjungi'
                        : 'Visited'
                      : 'Wishlist'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteWorldPlace(wp.id)}
                  aria-label="Remove place"
                  className="text-[var(--ink-muted)] hover:text-rose-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </StationeryCard>
    </div>
  );
};
