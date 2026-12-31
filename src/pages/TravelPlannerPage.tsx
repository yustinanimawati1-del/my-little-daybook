import React, { useState } from 'react';
import {
  CalendarRange,
  CheckSquare,
  Coins,
  Plane,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../data/countries';
import type { TravelStatus, TravelTrip } from '../types';
import { formatDateByPreference, toLocalDateKey } from '../utils/dateUtils';
import { StationeryCard } from '../components/ui/StationeryCard';

type TripTab = 'plans' | 'packing' | 'money';

export const TravelPlannerPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const trips = planner.travelTrips ?? [];

  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState(() => toLocalDateKey(new Date()));
  const [endDate, setEndDate] = useState(() => toLocalDateKey(new Date()));
  const [status, setStatus] = useState<TravelStatus>('dream');
  const [estimatedBudget, setEstimatedBudget] = useState('0');

  const [activeTripTab, setActiveTripTab] = useState<Record<string, TripTab>>({});
  const [newDayPlan, setNewDayPlan] = useState<Record<string, { day: string; activity: string }>>({});
  const [newPackItem, setNewPackItem] = useState<Record<string, string>>({});
  const [newExpense, setNewExpense] = useState<Record<string, { title: string; amount: string }>>({});

  if (!user) return null;

  const updateTrip = (tripId: string, updater: (t: TravelTrip) => TravelTrip) => {
    updatePlanner((prev) => ({
      ...prev,
      travelTrips: (prev.travelTrips ?? []).map((t) => (t.id === tripId ? updater(t) : t)),
    }));
  };

  const handleAddTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;
    const newTrip: TravelTrip = {
      id: `trip-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      destination: destination.trim(),
      startDate,
      endDate,
      status,
      estimatedBudget: Math.max(0, Number(estimatedBudget) || 0),
      dayPlans: [],
      packingList: [],
      expenses: [],
    };
    updatePlanner((prev) => ({
      ...prev,
      travelTrips: [newTrip, ...(prev.travelTrips ?? [])],
    }));
    setDestination('');
    setEstimatedBudget('0');
  };

  const handleDeleteTrip = (tripId: string) => {
    updatePlanner((prev) => ({
      ...prev,
      travelTrips: (prev.travelTrips ?? []).filter((t) => t.id !== tripId),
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
              ? 'Rencana destinasi, daftar barang bawaan, dan anggaran perjalanan.'
              : 'Plan destinations, daily itineraries, packing lists, and trip budgets.'}
          </p>
        </div>
      </div>

      {/* Add Trip Form */}
      <StationeryCard>
        <form onSubmit={handleAddTrip} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder={isId ? 'Nama destinasi (mis. Yogyakarta)' : 'Destination (e.g. Kyoto)'}
            className="lg:col-span-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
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
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as TravelStatus)}
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
          >
            <option value="dream">{isId ? 'Impian' : 'Dream'}</option>
            <option value="planned">{isId ? 'Terjadwal' : 'Planned'}</option>
            <option value="completed">{isId ? 'Selesai' : 'Completed'}</option>
          </select>

          <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--ink-secondary)] shrink-0">
              {isId ? 'Estimasi Budget:' : 'Estimated Budget:'}
            </span>
            <input
              type="number"
              min={0}
              value={estimatedBudget}
              onChange={(e) => setEstimatedBudget(e.target.value)}
              className="w-full max-w-xs rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
            />
          </div>

          <div className="lg:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={!destination.trim()}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{isId ? 'Tambah Perjalanan' : 'Add Trip'}</span>
            </button>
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
        <div className="space-y-4">
          {trips.map((trip) => {
            const tab = activeTripTab[trip.id] ?? 'plans';
            const spent = trip.expenses.reduce((s, e) => s + e.amount, 0);
            const remaining = trip.estimatedBudget - spent;
            const planDraft = newDayPlan[trip.id] ?? { day: 'Day 1', activity: '' };
            const packDraft = newPackItem[trip.id] ?? '';
            const expDraft = newExpense[trip.id] ?? { title: '', amount: '' };

            return (
              <StationeryCard key={trip.id}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-[var(--border-dashed)] pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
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

                  <button
                    type="button"
                    onClick={() => handleDeleteTrip(trip.id)}
                    aria-label="Delete trip"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* 3 Trip Tabs */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'plans', label: 'Day Plans', icon: CalendarRange },
                      { id: 'packing', label: 'Packing List', icon: CheckSquare },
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

                {/* Tab 1: Day Plans */}
                {tab === 'plans' && (
                  <div className="mt-3 space-y-2.5">
                    <div className="flex flex-col gap-2 sm:flex-row">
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
                        className="sm:w-28 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)]"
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
                        placeholder={isId ? 'Rencana kegiatan...' : 'Activity plan...'}
                        className="flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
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
                                activity: planDraft.activity.trim(),
                              },
                            ],
                          }));
                          setNewDayPlan((p) => ({
                            ...p,
                            [trip.id]: { day: planDraft.day, activity: '' },
                          }));
                        }}
                        className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white"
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
                            className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
                          >
                            <div>
                              <span className="mr-2 rounded-md bg-[var(--bg-soft)] px-2 py-0.5 font-bold text-[var(--ink-primary)]">
                                {dp.dayLabel}
                              </span>
                              <span className="text-[var(--ink-primary)]">{dp.activity}</span>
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

                {/* Tab 2: Packing List */}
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
                      <ul className="space-y-1.5">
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

                {/* Tab 3: Trip Money */}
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
                        placeholder={isId ? 'Pengeluaran (mis. Tiket, Hotel)' : 'Expense (e.g. Hotel)'}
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
                              { id: `te-${Date.now()}`, title: expDraft.title.trim(), amount: amt },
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
              </StationeryCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
