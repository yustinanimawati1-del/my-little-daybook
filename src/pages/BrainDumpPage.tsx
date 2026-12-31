import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRightCircle,
  ArrowUp,
  Brain,
  Check,
  Heart,
  Palette,
  Plus,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  BrainDumpItem,
  BrainDumpMap,
  BrainDumpPalette,
  DailyTask,
} from '../types';
import { toLocalDateKey } from '../utils/dateUtils';

interface SvgLine {
  id: string;
  d: string;
  favorite: boolean;
}

const PALETTE_OPTIONS: {
  id: BrainDumpPalette;
  label: string;
  idLabel: string;
  hex: string;
}[] = [
  { id: 'cream', label: 'Cream', idLabel: 'Krem', hex: '#FFFDF6' },
  { id: 'blush', label: 'Blush Pink', idLabel: 'Blush Pink', hex: '#FDE8EE' },
  { id: 'sage', label: 'Sage', idLabel: 'Sage', hex: '#ECF6EE' },
  { id: 'lavender', label: 'Lavender', idLabel: 'Lavender', hex: '#F2ECFA' },
  { id: 'butter', label: 'Butter', idLabel: 'Butter Yellow', hex: '#FFF6DB' },
  { id: 'sky', label: 'Cloud Blue', idLabel: 'Biru Awan', hex: '#E9F2FA' },
  { id: 'gingham', label: 'Gingham', idLabel: 'Kotak Gingham', hex: '#FCE7ED' },
];

export const BrainDumpPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const isMinimalMono = user?.theme === 'minimal-mono';

  const defaultTitle = isId
    ? 'Yang Ada di Pikiranku Minggu Ini'
    : 'Everything on my mind this week';

  // Build effective maps list (backwards-compatible with legacy brainDumpItems)
  const maps: BrainDumpMap[] = useMemo(() => {
    const existingMaps = planner.brainDumpMaps ?? [];
    if (existingMaps.length > 0) return existingMaps;
    return [
      {
        id: 'bdm-default',
        title: defaultTitle,
        palette: 'cream',
        cards: planner.brainDumpItems ?? [],
        createdAt: new Date().toISOString(),
      },
    ];
  }, [planner.brainDumpMaps, planner.brainDumpItems, defaultTitle]);

  const [activeMapId, setActiveMapId] = useState<string>(() => maps[0]?.id ?? 'bdm-default');
  const activeMap = useMemo(
    () => maps.find((m) => m.id === activeMapId) ?? maps[0],
    [maps, activeMapId],
  );

  const [quickInput, setQuickInput] = useState('');
  const [showPalettePicker, setShowPalettePicker] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [svgLines, setSvgLines] = useState<SvgLine[]>([]);
  const [svgSize, setSvgSize] = useState<{ w: number; h: number }>({ w: 800, h: 500 });

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mainCardRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const sortedCards = useMemo(() => {
    return [...(activeMap?.cards ?? [])].sort((a, b) => {
      if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [activeMap]);

  const computeSvgLines = useCallback(() => {
    const container = mapContainerRef.current;
    const mainEl = mainCardRef.current;
    if (!container || !mainEl) {
      setSvgLines([]);
      return;
    }

    const cRect = container.getBoundingClientRect();
    const mRect = mainEl.getBoundingClientRect();
    const x1 = mRect.left - cRect.left + mRect.width / 2;
    const y1 = mRect.bottom - cRect.top;

    const nextLines: SvgLine[] = [];
    sortedCards.forEach((card) => {
      const el = cardRefs.current[card.id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x2 = r.left - cRect.left + r.width / 2;
      const y2 = r.top - cRect.top;
      const midY = y1 + (y2 - y1) * 0.52;
      nextLines.push({
        id: card.id,
        d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${midY.toFixed(1)}, ${x2.toFixed(1)} ${midY.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        favorite: card.favorite,
      });
    });

    setSvgSize({ w: cRect.width, h: cRect.height });
    setSvgLines(nextLines);
  }, [sortedCards]);

  useLayoutEffect(() => {
    const raf = window.requestAnimationFrame(() => computeSvgLines());
    return () => window.cancelAnimationFrame(raf);
  }, [computeSvgLines, activeMap?.title, activeMap?.palette]);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => computeSvgLines());
    ro.observe(container);
    window.addEventListener('resize', computeSvgLines);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeSvgLines);
    };
  }, [computeSvgLines]);

  if (!user || !activeMap) return null;

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const commitMaps = (updater: (prevMaps: BrainDumpMap[]) => BrainDumpMap[]) => {
    updatePlanner((prev) => {
      const baseMaps: BrainDumpMap[] =
        (prev.brainDumpMaps ?? []).length > 0
          ? (prev.brainDumpMaps ?? [])
          : [
              {
                id: 'bdm-default',
                title: defaultTitle,
                palette: 'cream',
                cards: prev.brainDumpItems ?? [],
                createdAt: new Date().toISOString(),
              },
            ];
      const nextMaps = updater(baseMaps);
      return {
        ...prev,
        brainDumpMaps: nextMaps,
      };
    });
  };

  const updateActiveMap = (updater: (m: BrainDumpMap) => BrainDumpMap) => {
    commitMaps((prevMaps) =>
      prevMaps.map((m) => (m.id === activeMap.id ? updater(m) : m)),
    );
  };

  const handleCreateMap = () => {
    const newMap: BrainDumpMap = {
      id: `bdm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: isId
        ? `Peta Pikiran ${maps.length + 1}`
        : `Mind Map ${maps.length + 1}`,
      palette: 'cream',
      cards: [],
      createdAt: new Date().toISOString(),
    };
    commitMaps((prevMaps) => [...prevMaps, newMap]);
    setActiveMapId(newMap.id);
    notify(isId ? 'Peta baru dibuat!' : 'New map created!');
  };

  const handleDeleteMap = (mapId: string) => {
    if (maps.length <= 1) return;
    const remaining = maps.filter((m) => m.id !== mapId);
    commitMaps(() => remaining);
    if (activeMap.id === mapId && remaining[0]) {
      setActiveMapId(remaining[0].id);
    }
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickInput.trim();
    if (!trimmed) return;
    const palHex =
      PALETTE_OPTIONS.find((p) => p.id === activeMap.palette)?.hex ?? '#FFFDF6';
    const newCard: BrainDumpItem = {
      id: `bd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: trimmed,
      color: palHex,
      favorite: false,
      movedToDaily: false,
      createdAt: new Date().toISOString(),
    };
    updateActiveMap((m) => ({
      ...m,
      cards: [newCard, ...m.cards],
    }));
    setQuickInput('');
    notify(isId ? 'Pikiran ditambahkan!' : 'Thought added!');
  };

  const handleUpdateCardText = (cardId: string, text: string) => {
    updateActiveMap((m) => ({
      ...m,
      cards: m.cards.map((c) => (c.id === cardId ? { ...c, text } : c)),
    }));
  };

  const handleToggleFavorite = (cardId: string) => {
    updateActiveMap((m) => ({
      ...m,
      cards: m.cards.map((c) =>
        c.id === cardId ? { ...c, favorite: !c.favorite } : c,
      ),
    }));
  };

  const handleDeleteCard = (cardId: string) => {
    updateActiveMap((m) => ({
      ...m,
      cards: m.cards.filter((c) => c.id !== cardId),
    }));
  };

  const handleSendOneToToday = (card: BrainDumpItem) => {
    if (!card.text.trim()) return;
    const todayKey = toLocalDateKey(new Date());
    const newTask: DailyTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      date: todayKey,
      title: card.text.trim(),
      priority: card.favorite ? 'high' : 'medium',
      completed: false,
      category: 'Personal',
      recurrence: 'none',
    };
    updatePlanner((prev) => {
      const baseMaps: BrainDumpMap[] =
        (prev.brainDumpMaps ?? []).length > 0
          ? (prev.brainDumpMaps ?? [])
          : [
              {
                id: 'bdm-default',
                title: defaultTitle,
                palette: 'cream',
                cards: prev.brainDumpItems ?? [],
                createdAt: new Date().toISOString(),
              },
            ];
      return {
        ...prev,
        dailyTasks: [newTask, ...(prev.dailyTasks ?? [])],
        brainDumpMaps: baseMaps.map((m) =>
          m.id === activeMap.id
            ? {
                ...m,
                cards: m.cards.map((c) =>
                  c.id === card.id ? { ...c, movedToDaily: true } : c,
                ),
              }
            : m,
        ),
      };
    });
    notify(isId ? 'Ditambahkan ke Hari Ini!' : 'Added to Today!');
  };

  const handleSendFavoritesToWeek = () => {
    const favs = activeMap.cards.filter((c) => c.favorite && c.text.trim());
    if (favs.length === 0) {
      notify(
        isId
          ? 'Tandai ❤️ pada kartu yang ingin dikirim dulu.'
          : 'Tap ❤️ on cards you want to send first.',
      );
      return;
    }
    const todayKey = toLocalDateKey(new Date());
    const newTasks: DailyTask[] = favs.map((card, i) => ({
      id: `task-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 4)}`,
      date: todayKey,
      title: card.text.trim(),
      priority: 'high',
      completed: false,
      category: 'Personal',
      recurrence: 'none',
    }));

    updatePlanner((prev) => {
      const baseMaps: BrainDumpMap[] =
        (prev.brainDumpMaps ?? []).length > 0
          ? (prev.brainDumpMaps ?? [])
          : [
              {
                id: 'bdm-default',
                title: defaultTitle,
                palette: 'cream',
                cards: prev.brainDumpItems ?? [],
                createdAt: new Date().toISOString(),
              },
            ];
      const favIds = new Set(favs.map((f) => f.id));
      return {
        ...prev,
        dailyTasks: [...newTasks, ...(prev.dailyTasks ?? [])],
        brainDumpMaps: baseMaps.map((m) =>
          m.id === activeMap.id
            ? {
                ...m,
                cards: m.cards.map((c) =>
                  favIds.has(c.id) ? { ...c, movedToDaily: true } : c,
                ),
              }
            : m,
        ),
      };
    });
    notify(
      isId
        ? `${favs.length} kartu ❤️ masuk ke Rencana Harian!`
        : `${favs.length} ❤️ cards sent to Daily Planner!`,
    );
  };

  const handleTidy = () => {
    updateActiveMap((m) => ({
      ...m,
      cards: [...m.cards].sort((a, b) => {
        if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      }),
    }));
    window.requestAnimationFrame(() => computeSvgLines());
    notify(isId ? 'Kartu dirapikan!' : 'Mind map tidied!');
  };

  const activePaletteObj =
    PALETTE_OPTIONS.find((p) => p.id === activeMap.palette) ?? PALETTE_OPTIONS[0];
  const isGingham = activeMap.palette === 'gingham' && !isMinimalMono;

  return (
    <div className="collage-grid-paper flex min-h-[75vh] flex-col justify-between gap-5 rounded-3xl border border-[var(--border-paper)]/70 p-3 sm:p-5">
      <div className="space-y-4">
        {/* Top Compact Header Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/95 p-3 shadow-xs">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
              <Brain className="h-5 w-5" strokeWidth={1.7} />
            </div>
            <input
              type="text"
              value={activeMap.title}
              onChange={(e) =>
                updateActiveMap((m) => ({ ...m, title: e.target.value }))
              }
              aria-label={isId ? 'Judul peta pikiran' : 'Mind map title'}
              className="font-hand min-w-0 flex-1 bg-transparent text-2xl font-bold text-[var(--ink-primary)] outline-none focus:underline sm:text-3xl"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleCreateMap}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
            >
              <Plus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{isId ? 'Peta Baru' : 'New Map'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPalettePicker((s) => !s)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                showPalettePicker
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
              }`}
            >
              <Palette className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{isId ? 'Warna' : 'Color'}</span>
            </button>

            <button
              type="button"
              onClick={handleTidy}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
            >
              <Wand2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{isId ? 'Rapikan' : 'Tidy'}</span>
            </button>

            <button
              type="button"
              onClick={handleSendFavoritesToWeek}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs hover:opacity-95"
            >
              <ArrowRightCircle className="h-3.5 w-3.5" />
              <span>{isId ? 'Masukkan ke Minggu Ini' : 'Send ❤️ to This Week'}</span>
            </button>
          </div>
        </div>

        {/* Palette Selector Bar */}
        {showPalettePicker && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/95 px-3.5 py-2.5 shadow-xs">
            <span className="text-[11px] font-bold text-[var(--ink-secondary)]">
              {isId ? 'Palet Kartu:' : 'Card Palette:'}
            </span>
            {PALETTE_OPTIONS.map((pal) => {
              const active = activeMap.palette === pal.id;
              return (
                <button
                  key={pal.id}
                  type="button"
                  onClick={() =>
                    updateActiveMap((m) => ({ ...m, palette: pal.id }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)] text-[var(--ink-primary)] ring-1 ring-[var(--accent-primary)]/40'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]/50'
                  }`}
                >
                  <span
                    className={`h-3.5 w-3.5 rounded-full border border-[var(--border-paper)] ${
                      pal.id === 'gingham' ? 'brain-gingham-card' : ''
                    }`}
                    style={pal.id === 'gingham' ? undefined : { backgroundColor: pal.hex }}
                  />
                  <span>{isId ? pal.idLabel : pal.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Map Switcher Pills (if multiple maps exist) + Toast */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {maps.map((m) => {
              const active = m.id === activeMap.id;
              return (
                <div
                  key={m.id}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white shadow-2xs'
                      : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveMapId(m.id)}
                    className="max-w-[160px] truncate"
                  >
                    {m.title || defaultTitle}
                  </button>
                  {maps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteMap(m.id)}
                      aria-label={isId ? 'Hapus peta' : 'Delete map'}
                      className={`ml-0.5 rounded-full p-0.5 ${
                        active ? 'text-white/80 hover:text-white' : 'text-[var(--ink-muted)] hover:text-rose-600'
                      }`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {toast && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800 shadow-xs">
              <Check className="h-3.5 w-3.5" />
              {toast}
            </span>
          )}
        </div>

        {/* Mind-Map Area: Main Topic Card + Curved SVG Connectors + Thought Cards */}
        <div ref={mapContainerRef} className="relative pt-2 pb-4">
          {/* Curved Inline SVG Connectors (Desktop/Tablet) */}
          {svgLines.length > 0 && (
            <svg
              width={svgSize.w}
              height={svgSize.h}
              viewBox={`0 0 ${svgSize.w} ${svgSize.h}`}
              className="pointer-events-none absolute inset-0 hidden sm:block"
              aria-hidden="true"
            >
              {svgLines.map((line) => (
                <path
                  key={line.id}
                  d={line.d}
                  fill="none"
                  stroke={line.favorite ? 'var(--accent-primary)' : 'var(--border-dashed)'}
                  strokeWidth={line.favorite ? 2.2 : 1.7}
                  strokeDasharray={line.favorite ? undefined : '5 5'}
                  strokeLinecap="round"
                  opacity={line.favorite ? 0.75 : 0.85}
                />
              ))}
            </svg>
          )}

          {/* Top-Center Main Topic Card */}
          <div className="relative z-10 mb-8 flex justify-center sm:mb-12">
            <div
              ref={mainCardRef}
              className="w-full max-w-md rounded-2xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] px-5 py-4 text-center shadow-[var(--shadow-paper)]"
            >
              <span className="inline-block rounded-full bg-[var(--bg-card)]/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                {isId ? 'Topik Utama' : 'Main Topic'}
              </span>
              <input
                type="text"
                value={activeMap.title}
                onChange={(e) =>
                  updateActiveMap((m) => ({ ...m, title: e.target.value }))
                }
                placeholder={defaultTitle}
                className="font-hand mt-1.5 w-full bg-transparent text-center text-2xl font-bold text-[var(--ink-primary)] outline-none sm:text-3xl"
              />
              <p className="mt-1 text-[11px] font-semibold text-[var(--ink-secondary)]">
                {sortedCards.length}{' '}
                {isId ? 'kartu pikiran' : sortedCards.length === 1 ? 'thought' : 'thoughts'}
                {' · '}
                {sortedCards.filter((c) => c.favorite).length} ❤️
              </p>
            </div>
          </div>

          {/* Connected Thought Cards Grid */}
          {sortedCards.length === 0 ? (
            <div className="relative z-10 mx-auto max-w-md rounded-2xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-card)]/90 p-8 text-center">
              <Brain className="mx-auto h-9 w-9 text-[var(--ink-muted)]" strokeWidth={1.5} />
              <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
                {isId ? 'Belum ada kartu pikiran' : 'No thought cards yet'}
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                {isId
                  ? 'Ketik di kotak bawah untuk menambahkan ide pertamamu!'
                  : 'Type in the quick input below to add your first thought!'}
              </p>
            </div>
          ) : (
            <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {sortedCards.map((card) => (
                <div
                  key={card.id}
                  ref={(el) => {
                    cardRefs.current[card.id] = el;
                  }}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border p-3.5 shadow-[var(--shadow-paper)] transition ${
                    isGingham ? 'brain-gingham-card' : 'vision-collage-card'
                  } ${
                    card.favorite
                      ? 'border-rose-300 ring-2 ring-rose-300/45'
                      : 'border-[var(--border-paper)]'
                  }`}
                  style={
                    !isGingham && !isMinimalMono
                      ? ({ '--card-pastel': activePaletteObj.hex } as React.CSSProperties)
                      : undefined
                  }
                >
                  {/* Directly Editable Text */}
                  <textarea
                    rows={2}
                    value={card.text}
                    onChange={(e) => handleUpdateCardText(card.id, e.target.value)}
                    aria-label={isId ? 'Edit isi pikiran' : 'Edit thought text'}
                    className="w-full resize-none bg-transparent text-sm font-medium leading-snug text-[var(--ink-primary)] outline-none focus:rounded-lg focus:bg-[var(--bg-card)]/50 focus:p-1"
                  />

                  {/* Card Footer Actions */}
                  <div className="flex items-center justify-between gap-1.5 border-t border-[var(--border-paper)]/60 pt-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(card.id)}
                        aria-label={isId ? 'Tandai favorit' : 'Toggle favorite'}
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition ${
                          card.favorite
                            ? 'border-rose-300 bg-rose-100 text-rose-600'
                            : 'border-[var(--border-paper)] bg-[var(--bg-card)]/90 text-[var(--ink-muted)] hover:text-rose-500'
                        }`}
                      >
                        <Heart
                          className="h-3.5 w-3.5"
                          fill={card.favorite ? 'currentColor' : 'none'}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSendOneToToday(card)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                          card.movedToDaily
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                            : 'border-[var(--border-paper)] bg-[var(--bg-card)]/90 text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
                        }`}
                      >
                        <ArrowRightCircle className="h-3 w-3 text-[var(--accent-primary)]" />
                        <span>
                          {card.movedToDaily
                            ? isId
                              ? 'Di Hari Ini'
                              : 'In Today'
                            : isId
                              ? '+ Tambah ke Hari Ini'
                              : '+ Add to Today'}
                        </span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteCard(card.id)}
                      aria-label={isId ? 'Hapus kartu' : 'Delete card'}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)]/90 text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Floating Quick Input ("Ada lagi yang ingin ditulis...?") */}
      <form
        onSubmit={handleAddCard}
        className="sticky bottom-3 z-20 mx-auto flex w-full max-w-2xl items-center gap-2 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)]/95 p-1.5 pl-4 shadow-md backdrop-blur-xs"
      >
        <input
          type="text"
          value={quickInput}
          onChange={(e) => setQuickInput(e.target.value)}
          placeholder={
            isId
              ? 'Ada lagi yang ingin ditulis...?'
              : 'Anything else on your mind...?'
          }
          className="min-w-0 flex-1 bg-transparent text-sm text-[var(--ink-primary)] outline-none placeholder:text-[var(--ink-muted)]"
        />
        <button
          type="submit"
          disabled={!quickInput.trim()}
          aria-label={isId ? 'Kirim pikiran' : 'Send thought'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white shadow-xs transition hover:opacity-95 disabled:opacity-45"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
