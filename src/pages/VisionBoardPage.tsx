import React, { useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  CalendarDays,
  Check,
  ImagePlus,
  LayoutGrid,
  Link2,
  ListChecks,
  Pencil,
  PiggyBank,
  Plus,
  Quote,
  Sparkles,
  StickyNote,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  VisionBoardData,
  VisionCard,
  VisionCardType,
  VisionCategory,
} from '../types';
import { StationeryCard } from '../components/ui/StationeryCard';
import { toLocalDateKey } from '../utils/dateUtils';

type VisionFilterGroup =
  | 'all'
  | 'photo'
  | 'notes-words'
  | 'planner'
  | 'word-aff'
  | 'target';

const VISION_CATEGORIES: { id: VisionCategory; en: string; idLabel: string }[] = [
  { id: 'self', en: 'Self', idLabel: 'Diri Sendiri' },
  { id: 'career', en: 'Career', idLabel: 'Karier' },
  { id: 'health', en: 'Health', idLabel: 'Kesehatan' },
  { id: 'finance', en: 'Finance', idLabel: 'Keuangan' },
  { id: 'travel', en: 'Travel', idLabel: 'Liburan' },
];

interface ToolbarItem {
  id: VisionCardType;
  label: string;
  idLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  instant?: boolean;
}

const TOOLBAR_ITEMS: ToolbarItem[] = [
  { id: 'photo', label: 'Photo', idLabel: 'Photo', icon: ImagePlus },
  { id: 'note', label: 'Note', idLabel: 'Note', icon: StickyNote },
  { id: 'words', label: 'Words', idLabel: 'Words', icon: Tag },
  { id: 'today-list', label: "Today's List", idLabel: "Today's List", icon: ListChecks, instant: true },
  { id: 'calendar', label: 'Calendar', idLabel: 'Calendar', icon: CalendarDays, instant: true },
  { id: 'savings', label: 'Savings Goal', idLabel: 'Savings Goal', icon: PiggyBank },
  { id: 'countdown', label: 'Countdown', idLabel: 'Countdown', icon: CalendarClock },
  { id: 'affirmation', label: 'Affirmation', idLabel: 'Affirmation', icon: Quote },
  { id: 'word', label: 'Word of the Year', idLabel: 'Word of the Year', icon: Sparkles },
];

const VISION_COLORS = [
  { id: 'blush', hex: '#FDE8EE', tape: 'rgba(244, 182, 194, 0.72)' },
  { id: 'butter', hex: '#FFF6DB', tape: 'rgba(251, 230, 162, 0.78)' },
  { id: 'mint', hex: '#ECF6EE', tape: 'rgba(134, 199, 180, 0.65)' },
  { id: 'sky', hex: '#E9F2FA', tape: 'rgba(162, 205, 238, 0.72)' },
  { id: 'lavender', hex: '#F2ECFA', tape: 'rgba(205, 192, 238, 0.72)' },
  { id: 'peach', hex: '#FFEFE2', tape: 'rgba(246, 194, 162, 0.72)' },
];

const TILT_CLASSES = [
  'sm:-rotate-[0.9deg]',
  'sm:rotate-[0.8deg]',
  'sm:-rotate-[0.5deg]',
  'sm:rotate-[0.6deg]',
];

async function compressImageWidth(file: File, maxWidth = 640): Promise<string> {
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
        resolve(canvas.toDataURL('image/jpeg', 0.76));
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function getTargetCountdown(targetDate: string | undefined, isId: boolean) {
  if (!targetDate) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(`${targetDate}T00:00:00`).getTime();
  if (Number.isNaN(target)) return null;
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return isId ? 'Hari ini!' : 'Today!';
  if (diffDays > 0) return isId ? `${diffDays} hari lagi` : `${diffDays} days left`;
  return isId ? 'Sudah tercapai' : 'Milestone reached';
}

function formatNumber(n: number) {
  return new Intl.NumberFormat('id-ID').format(Math.max(0, Math.round(n)));
}

function isSavingsCard(card: VisionCard) {
  const t = card.type ?? 'photo';
  return t === 'savings' || (t === 'target' && card.targetMode !== 'countdown');
}

function isCountdownCard(card: VisionCard) {
  const t = card.type ?? 'photo';
  return t === 'countdown' || (t === 'target' && card.targetMode === 'countdown');
}

function matchesFilter(card: VisionCard, filter: VisionFilterGroup): boolean {
  if (filter === 'all') return true;
  const t = card.type ?? 'photo';
  if (filter === 'photo') return t === 'photo';
  if (filter === 'notes-words') return t === 'note' || t === 'words';
  if (filter === 'planner') return t === 'today-list' || t === 'calendar';
  if (filter === 'word-aff') return t === 'word' || t === 'affirmation';
  if (filter === 'target') return isSavingsCard(card) || isCountdownCard(card);
  return true;
}

export const VisionBoardPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const isMinimalMono = user?.theme === 'minimal-mono';

  const vision: VisionBoardData = planner.visionBoard ?? {
    wordOfTheYear: '',
    yearIntention: '',
    cards: [],
    affirmations: [],
  };

  const [filterGroup, setFilterGroup] = useState<VisionFilterGroup>('all');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Card form states
  const [cardType, setCardType] = useState<VisionCardType>('photo');
  const [cardTitle, setCardTitle] = useState('');
  const [cardSubtitle, setCardSubtitle] = useState('');
  const [cardCategory, setCardCategory] = useState<VisionCategory>('self');
  const [cardColor, setCardColor] = useState(VISION_COLORS[0].hex);
  const [cardImage, setCardImage] = useState<string | undefined>(undefined);
  const [imageUrlInput, setImageUrlInput] = useState('');

  // Target fields
  const [targetCurrent, setTargetCurrent] = useState('');
  const [targetGoal, setTargetGoal] = useState('');
  const [targetCurrency, setTargetCurrency] = useState('Rp');
  const [targetDate, setTargetDate] = useState('');

  const [affirmationInput, setAffirmationInput] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const fileRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLDivElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  const filteredCards = useMemo(() => {
    return vision.cards.filter((c) => matchesFilter(c, filterGroup));
  }, [vision.cards, filterGroup]);

  // Live data for Today's List & Mini Calendar widgets (no duplicate DB)
  const todayKey = toLocalDateKey(new Date());
  const todaysTasks = useMemo(() => {
    const priorityRank = { high: 0, medium: 1, low: 2 };
    return (planner.dailyTasks ?? [])
      .filter((t) => t.date === todayKey)
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return priorityRank[a.priority] - priorityRank[b.priority];
      })
      .slice(0, 5);
  }, [planner.dailyTasks, todayKey]);

  const miniCal = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startsMonday = user?.firstDayOfWeek !== 'sunday';
    const rawOffset = firstDay.getDay(); // 0=Sun..6=Sat
    const leadingBlanks = startsMonday ? (rawOffset === 0 ? 6 : rawOffset - 1) : rawOffset;
    const monthLabel = now.toLocaleDateString(isId ? 'id-ID' : 'en-US', {
      month: 'long',
      year: 'numeric',
    });
    const weekdays = startsMonday
      ? isId
        ? ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg']
        : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
      : isId
        ? ['Mg', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb']
        : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    const eventDays = new Set<number>();
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    (planner.calendarEvents ?? []).forEach((ev) => {
      if (ev.date.startsWith(prefix)) {
        const d = Number(ev.date.slice(8, 10));
        if (!Number.isNaN(d)) eventDays.add(d);
      }
    });

    return {
      monthLabel,
      weekdays,
      leadingBlanks,
      daysInMonth,
      todayDate: now.getDate(),
      eventDays,
    };
  }, [planner.calendarEvents, user?.firstDayOfWeek, isId]);

  if (!user) return null;

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const updateVision = (updater: (prev: VisionBoardData) => VisionBoardData) => {
    updatePlanner((prev) => {
      const current: VisionBoardData = prev.visionBoard ?? {
        wordOfTheYear: '',
        yearIntention: '',
        cards: [],
        affirmations: [],
      };
      return {
        ...prev,
        visionBoard: updater(current),
      };
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setCardTitle('');
    setCardSubtitle('');
    setCardImage(undefined);
    setImageUrlInput('');
    setTargetCurrent('');
    setTargetGoal('');
    setTargetDate('');
  };

  const handleToolbarClick = (item: ToolbarItem) => {
    if (item.instant) {
      const defaultTitle =
        item.id === 'today-list'
          ? isId
            ? 'Prioritas Hari Ini'
            : "Today's List"
          : isId
            ? 'Kalender Bulan Ini'
            : 'Monthly Calendar';
      const defaultColor =
        item.id === 'today-list' ? VISION_COLORS[2].hex : VISION_COLORS[3].hex;
      const newCard: VisionCard = {
        id: `vc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: item.id,
        title: defaultTitle,
        category: 'self',
        color: defaultColor,
        createdAt: new Date().toISOString(),
      };
      updateVision((v) => ({
        ...v,
        cards: [newCard, ...v.cards],
      }));
      setFilterGroup('all');
      notify(
        isId
          ? `Kartu ${item.idLabel} ditambahkan!`
          : `${item.label} card added!`,
      );
      return;
    }

    setEditingId(null);
    setCardType(item.id);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 180);
  };

  const startEditCard = (card: VisionCard) => {
    const rawType: VisionCardType = card.type ?? 'photo';
    const resolvedType: VisionCardType =
      rawType === 'target'
        ? card.targetMode === 'countdown'
          ? 'countdown'
          : 'savings'
        : rawType;

    setEditingId(card.id);
    setCardType(resolvedType);
    setCardTitle(card.title);
    setCardSubtitle(card.subtitle ?? '');
    setCardCategory(card.category);
    setCardColor(card.color || VISION_COLORS[0].hex);
    if (card.imageDataUrl && card.imageDataUrl.startsWith('data:')) {
      setCardImage(card.imageDataUrl);
      setImageUrlInput('');
    } else {
      setCardImage(undefined);
      setImageUrlInput(card.imageDataUrl ?? '');
    }
    setTargetCurrent(card.targetCurrent != null ? String(card.targetCurrent) : '');
    setTargetGoal(card.targetGoal != null ? String(card.targetGoal) : '');
    setTargetCurrency(card.targetCurrency ?? 'Rp');
    setTargetDate(card.targetDate ?? '');
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageWidth(file, 640);
      setCardImage(compressed);
      setImageUrlInput('');
      notify(isId ? 'Foto dikompresi & siap!' : 'Photo compressed & ready!');
    } catch {
      notify(isId ? 'Gagal memproses gambar.' : 'Could not load image.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSubmitCard = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cardTitle.trim();
    if (!trimmed) return;

    const resolvedImage =
      cardType === 'photo' ? cardImage || imageUrlInput.trim() || undefined : undefined;

    const isSav = cardType === 'savings';
    const isCnt = cardType === 'countdown';

    const payload: Omit<VisionCard, 'id' | 'createdAt'> = {
      type: cardType,
      title: trimmed,
      subtitle: cardSubtitle.trim() || undefined,
      category: cardCategory,
      color: cardColor,
      imageDataUrl: resolvedImage,
      targetMode: isSav ? 'savings' : isCnt ? 'countdown' : undefined,
      targetCurrent: isSav ? Math.max(0, Number(targetCurrent) || 0) : undefined,
      targetGoal: isSav ? Math.max(1, Number(targetGoal) || 1) : undefined,
      targetCurrency: isSav ? targetCurrency.trim() || 'Rp' : undefined,
      targetDate: isCnt ? targetDate || undefined : undefined,
    };

    if (editingId) {
      updateVision((v) => ({
        ...v,
        cards: v.cards.map((c) => (c.id === editingId ? { ...c, ...payload } : c)),
      }));
      setFailedImages((prev) => {
        const next = { ...prev };
        delete next[editingId];
        return next;
      });
      resetForm();
      notify(isId ? 'Kartu kolase diperbarui!' : 'Collage card updated!');
      return;
    }

    const newCard: VisionCard = {
      id: `vc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...payload,
    };
    updateVision((v) => ({
      ...v,
      cards: [newCard, ...v.cards],
    }));
    resetForm();
    notify(isId ? 'Kartu ditambahkan ke kolase!' : 'Card added to collage!');
  };

  const handleQuickRecolor = (id: string, hex: string) => {
    updateVision((v) => ({
      ...v,
      cards: v.cards.map((c) => (c.id === id ? { ...c, color: hex } : c)),
    }));
  };

  const handleDeleteCard = (id: string) => {
    if (editingId === id) resetForm();
    updateVision((v) => ({
      ...v,
      cards: v.cards.filter((c) => c.id !== id),
    }));
  };

  const toggleDailyTaskFromBoard = (taskId: string) => {
    updatePlanner((prev) => ({
      ...prev,
      dailyTasks: (prev.dailyTasks ?? []).map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t,
      ),
    }));
  };

  const handleAddAffirmation = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = affirmationInput.trim();
    if (!trimmed) return;
    updateVision((v) => ({
      ...v,
      affirmations: [
        { id: `af-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, text: trimmed },
        ...v.affirmations,
      ],
    }));
    setAffirmationInput('');
  };

  const handleDeleteAffirmation = (id: string) => {
    updateVision((v) => ({
      ...v,
      affirmations: v.affirmations.filter((a) => a.id !== id),
    }));
  };

  const getCategoryLabel = (cat: VisionCategory) => {
    const found = VISION_CATEGORIES.find((c) => c.id === cat);
    if (!found) return cat;
    return isId ? found.idLabel : found.en;
  };

  const getTypeLabel = (card: VisionCard) => {
    const t = card.type ?? 'photo';
    if (t === 'target') {
      return card.targetMode === 'countdown' ? 'Countdown' : 'Savings Goal';
    }
    const found = TOOLBAR_ITEMS.find((i) => i.id === t);
    if (!found) return t;
    return isId ? found.idLabel : found.label;
  };

  const getCardBackground = (hex?: string) => {
    if (isMinimalMono || !hex) return undefined;
    return hex;
  };

  const getTapeColor = (hex?: string, index = 0) => {
    const match = VISION_COLORS.find((c) => c.hex === hex);
    if (match) return match.tape;
    return VISION_COLORS[index % VISION_COLORS.length].tape;
  };

  const countByGroup = (group: VisionFilterGroup) => {
    return vision.cards.filter((c) => matchesFilter(c, group)).length;
  };

  const showComposerFields = cardType !== 'today-list' && cardType !== 'calendar';

  return (
    <div className="collage-grid-paper space-y-5 rounded-3xl border border-[var(--border-paper)]/70 p-3 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--accent-primary)] shadow-xs">
            <LayoutGrid className="h-5 w-5" strokeWidth={1.7} />
          </div>
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              Vision Board
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Papan kolase impian, catatan tempel, target, dan afirmasi harian.'
                : 'Your cozy collage of dreams, sticky notes, targets, and affirmations.'}
            </p>
          </div>
        </div>

        {toast && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 texpy-1 text-xs font-bold text-emerald-800 shadow-xs">
            <Check className="h-3.5 w-3.5" />
            {toast}
          </span>
        )}
      </div>

      {/* Horizontal Scrollable Quick-Add Collage Toolbar */}
      <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/90 p-2.5 shadow-xs">
        <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          {isId ? 'Tambah Kartu Kolase (1 Klik)' : 'Quick Add Collage Card'}
        </p>
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1"
          role="toolbar"
          aria-label={isId ? 'Toolbar tambah kartu kolase' : 'Add collage card toolbar'}
        >
          {TOOLBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isSelected = !item.instant && cardType === item.id && !editingId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleToolbarClick(item)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                  isSelected
                    ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                    : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${
                    isSelected ? 'text-white' : 'text-[var(--accent-primary)]'
                  }`}
                  strokeWidth={1.8}
                />
                <span>{isId ? item.idLabel : item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Word of the Year Highlight Banner */}
      <StationeryCard className="bg-[var(--bg-card)]/90 backdrop-blur-xs">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Word of the Year</span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
              {isId ? 'Kata Utama Tahun Ini' : 'Your Word for This Year'}
            </label>
            <input
              type="text"
              value={vision.wordOfTheYear}
              onChange={(e) =>
                updateVision((v) => ({ ...v, wordOfTheYear: e.target.value }))
              }
              placeholder={isId ? 'Mis. Calm · Bloom, Tenang...' : 'e.g. Calm · Bloom, Focus...'}
              className="font-hand w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-2 text-2xl font-bold text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
              {isId ? '1 Kalimat Niat Tahun Ini' : 'One-Sentence Yearly Intention'}
            </label>
            <input
              type="text"
              value={vision.yearIntention}
              onChange={(e) =>
                updateVision((v) => ({ ...v, yearIntention: e.target.value }))
              }
              placeholder={
                isId
                  ? 'Tahun ini aku ingin melangkah lebih tenang dan konsisten...'
                  : 'This year I want to move with peace and consistency...'
              }
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-3 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        </div>
      </StationeryCard>

      {/* 2. Add / Edit Collage Card Form */}
      <div ref={formRef}>
        <StationeryCard className="bg-[var(--bg-card)]/95">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
              {editingId
                ? isId
                  ? 'Edit Kartu Kolase'
                  : 'Edit Collage Card'
                : `${isId ? 'Buat Kartu' : 'Create Card'}: ${
                    TOOLBAR_ITEMS.find((i) => i.id === cardType)?.[
                      isId ? 'idLabel' : 'label'
                    ] ?? 'Photo'
                  }`}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-3.5 w-3.5" />
                <span>{isId ? 'Batal Edit' : 'Cancel Edit'}</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitCard} className="space-y-3">
            {/* Title + Category */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                ref={titleInputRef}
                type="text"
                value={cardTitle}
                onChange={(e) => setCardTitle(e.target.value)}
                placeholder={
                  cardType === 'note'
                    ? isId
                      ? 'Judul atau isi catatan tempel...'
                      : 'Sticky note title or text...'
                    : cardType === 'words'
                      ? isId
                        ? '2–4 kata kunci (mis. Calm · Brave · Home)...'
                        : '2–4 keywords (e.g. Calm · Brave · Home)...'
                      : cardType === 'word'
                        ? isId
                          ? '1 kata utama (mis. Bloom)...'
                          : 'Main word (e.g. Bloom)...'
                        : cardType === 'affirmation'
                          ? isId
                            ? 'Tulis kalimat afirmasi positif...'
                            : 'Write a positive affirmation...'
                          : cardType === 'savings'
                            ? isId
                              ? 'Nama target tabungan...'
                              : 'Savings goal name...'
                            : cardType === 'countdown'
                              ? isId
                                ? 'Nama momen / impian (mis. Menuju Kyoto)...'
                                : 'Dream milestone (e.g. Trip to Kyoto)...'
                              : cardType === 'today-list' || cardType === 'calendar'
                                ? isId
                                  ? 'Judul kartu...'
                                  : 'Card title...'
                                : isId
                                  ? 'Judul impian (foto tidak wajib)...'
                                  : 'Dream title (photo optional)...'
                }
                className="sm:col-span-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
              />
              <select
                value={cardCategory}
                onChange={(e) => setCardCategory(e.target.value as VisionCategory)}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm font-semibold text-[var(--ink-primary)] outline-none"
              >
                {VISION_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isId ? c.idLabel : c.en}
                  </option>
                ))}
              </select>
            </div>

            {/* Optional Subtitle / Body */}
            {showComposerFields && cardType !== 'savings' && cardType !== 'countdown' && (
              <input
                type="text"
                value={cardSubtitle}
                onChange={(e) => setCardSubtitle(e.target.value)}
                placeholder={
                  cardType === 'note'
                    ? isId
                      ? 'Detail catatan tempel (opsional)...'
                      : 'Extra sticky note details (optional)...'
                    : cardType === 'words'
                      ? isId
                        ? 'Catatan mood tahun ini (opsional)...'
                        : 'Mood note for this year (optional)...'
                      : cardType === 'word'
                        ? isId
                          ? 'Kalimat niat singkat tahun ini (opsional)...'
                          : 'Short yearly intention (optional)...'
                        : cardType === 'affirmation'
                          ? isId
                            ? 'Catatan kecil / sumber (opsional)...'
                            : 'Small note / source (optional)...'
                          : isId
                            ? 'Caption singkat di bawah kartu (opsional)...'
                            : 'Short caption (optional)...'
                }
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
              />
            )}

            {/* Savings Goal Fields */}
            {cardType === 'savings' && (
              <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)]/70 p-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={targetCurrency}
                  onChange={(e) => setTargetCurrency(e.target.value)}
                  placeholder="Rp / $"
                  className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] outline-none"
                />
                <input
                  type="number"
                  min="0"
                  value={targetCurrent}
                  onChange={(e) => setTargetCurrent(e.target.value)}
                  placeholder={isId ? 'Terkumpul (mis. 1500000)' : 'Saved (e.g. 1500)'}
                  className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
                />
                <input
                  type="number"
                  min="1"
                  value={targetGoal}
                  onChange={(e) => setTargetGoal(e.target.value)}
                  placeholder={isId ? 'Target (mis. 4000000)' : 'Goal (e.g. 4000)'}
                  className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
                />
              </div>
            )}

            {/* Countdown Fields */}
            {cardType === 'countdown' && (
              <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)]/70 p-3">
                <label className="text-xs font-semibold text-[var(--ink-secondary)]">
                  {isId ? 'Tanggal Impian:' : 'Dream Date:'}
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
                />
              </div>
            )}

            {/* Photo upload or URL (for 'photo' type, completely optional) */}
            {cardType === 'photo' && (
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]">
                  <ImagePlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>{isId ? 'Upload Foto' : 'Upload Photo'}</span>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleImageSelect(e)}
                    className="sr-only"
                  />
                </label>

                <div className="flex min-w-[170px] flex-1 items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2">
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => {
                      setImageUrlInput(e.target.value);
                      if (e.target.value.trim()) setCardImage(undefined);
                    }}
                    placeholder={
                      isId
                        ? 'Atau tempel URL gambar (opsional)...'
                        : 'Or paste image URL (optional)...'
                    }
                    className="w-full bg-transparent text-xs text-[var(--ink-primary)] outline-none"
                  />
                </div>

                {cardImage && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-[11px] text-[var(--ink-secondary)]">
                    <span>{isId ? 'Foto siap' : 'Photo ready'}</span>
                    <button
                      type="button"
                      onClick={() => setCardImage(undefined)}
                      aria-label="Remove image"
                      className="text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Color Palette + Submit */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {!isMinimalMono && (
                  <div className="flex items-center gap-1.5">
                    <span className="mr-1 text-[11px] font-semibold text-[var(--ink-secondary)]">
                      {isId ? 'Warna:' : 'Color:'}
                    </span>
                    {VISION_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCardColor(c.hex)}
                        aria-label={c.id}
                        className={`h-5 w-5 rounded-full border transition ${
                          cardColor === c.hex
                            ? 'scale-110 border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/30'
                            : 'border-[var(--border-paper)]'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={!cardTitle.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
              >
                {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>
                  {editingId
                    ? isId
                      ? 'Simpan Perubahan'
                      : 'Save Changes'
                    : isId
                      ? 'Tambah ke Papan'
                      : 'Add to Board'}
                </span>
              </button>
            </div>
          </form>
        </StationeryCard>
      </div>

      {/* 3. Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', en: 'All', idLabel: 'Semua' },
            { id: 'photo', en: 'Photo', idLabel: 'Foto' },
            { id: 'notes-words', en: 'Note & Words', idLabel: 'Note & Words' },
            { id: 'planner', en: 'Planner Widgets', idLabel: 'List & Kalender' },
            { id: 'word-aff', en: 'Word & Affirmation', idLabel: 'Word & Afirmasi' },
            { id: 'target', en: 'Targets', idLabel: 'Target' },
          ] as { id: VisionFilterGroup; en: string; idLabel: string }[]
        ).map((f) => {
          const active = filterGroup === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterGroup(f.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                  : 'border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
              }`}
            >
              <span>{isId ? f.idLabel : f.en}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  active
                    ? 'bg-white/25 text-white'
                    : 'bg-[var(--bg-paper)] text-[var(--ink-muted)]'
                }`}
              >
                {countByGroup(f.id)}
              </span>
            </button>
          );
        })}
      </div>

      {/* 4. Responsive Masonry Collage Board */}
      {filteredCards.length === 0 ? (
        <StationeryCard className="bg-[var(--bg-card)]/90">
          <div className="py-10 text-center">
            <LayoutGrid className="mx-auto h-9 w-9 text-[var(--ink-muted)]" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
              {vision.cards.length === 0
                ? isId
                  ? 'Papan kolase masih kosong'
                  : 'Your collage board is empty'
                : isId
                  ? 'Belum ada kartu di kategori ini'
                  : 'No cards in this filter yet'}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Klik salah satu tombol di toolbar atas untuk menambahkan kartu.'
                : 'Click any button in the toolbar above to add a collage card.'}
            </p>
          </div>
        </StationeryCard>
      ) : (
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
          {filteredCards.map((card, index) => {
            const cType: VisionCardType = card.type ?? 'photo';
            const tiltClass = isMinimalMono ? '' : TILT_CLASSES[index % TILT_CLASSES.length];
            const cardBg = getCardBackground(card.color);
            const tapeBg = getTapeColor(card.color, index);
            const showImage =
              cType === 'photo' && card.imageDataUrl && !failedImages[card.id];
            const savCard = isSavingsCard(card);
            const cntCard = isCountdownCard(card);

            const pct =
              savCard && card.targetGoal
                ? Math.min(
                    100,
                    Math.round(((card.targetCurrent ?? 0) / Math.max(1, card.targetGoal)) * 100),
                  )
                : 0;
            const countdownLabel = cntCard
              ? getTargetCountdown(card.targetDate, isId)
              : null;

            const wordTokens =
              cType === 'words'
                ? card.title
                    .split(/[·,•|]+/)
                    .map((w) => w.trim())
                    .filter(Boolean)
                : [];

            return (
              <div
                key={card.id}
                className={`relative mb-5 break-inside-avoid pt-2.5 transition-transform duration-200 ${tiltClass} sm:hover:rotate-0`}
              >
                {/* Pastel Washi Tape Accent (hidden in Minimal Mono) */}
                {!isMinimalMono && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-1/2 z-10 h-4 w-16 -translate-x-1/2 -rotate-2 rounded-[2px] border-x-2 border-dotted border-white/70 shadow-2xs"
                    style={{ backgroundColor: tapeBg }}
                  />
                )}

                <div
                  className="vision-collage-card overflow-hidden rounded-2xl border border-[var(--border-paper)] shadow-[var(--shadow-paper)]"
                  style={
                    cardBg
                      ? ({ '--card-pastel': cardBg } as React.CSSProperties)
                      : undefined
                  }
                >
                  {/* Photo Header if present */}
                  {showImage && (
                    <div className="w-full overflow-hidden border-b border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 pb-0">
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl">
                        <img
                          src={card.imageDataUrl}
                          alt={card.title}
                          loading="lazy"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [card.id]: true }))
                          }
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-3 p-4">
                    {/* Badges Row */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)]/90 px-2.5 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]">
                        {cType === 'word' && <Sparkles className="h-2.5 w-2.5 text-[var(--accent-primary)]" />}
                        {cType === 'words' && <Tag className="h-2.5 w-2.5 text-[var(--accent-primary)]" />}
                        {cType === 'note' && <StickyNote className="h-2.5 w-2.5 text-[var(--accent-primary)]" />}
                        {cType === 'today-list' && <ListChecks className="h-2.5 w-2.5 text-[var(--accent-primary)]" />}
                        {cType === 'calendar' && <CalendarDays className="h-2.5 w-2.5 text-[var(--accent-primary)]" />}
                        {cType === 'affirmation' && <Quote className="h-2.5 w-2.5 text-[var(--accent-primary)]" />}
                        {savCard && <PiggyBank className="h-2.5 w-2.5 text-[var(--accent-primary)]" />}
                        {cntCard && <CalendarClock className="h-2.5 w-2.5 text-[var(--accent-primary)]" />}
                        <span>{getTypeLabel(card)}</span>
                      </span>
                      <span className="rounded-full bg-[var(--bg-card)]/75 px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-muted)]">
                        {getCategoryLabel(card.category)}
                      </span>
                    </div>

                    {/* Card Body by Type */}
                    {cType === 'word' ? (
                      <div className="py-2 text-center">
                        <p className="font-hand text-3xl font-bold leading-tight text-[var(--ink-primary)] sm:text-4xl">
                          {card.title}
                        </p>
                        {card.subtitle && (
                          <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                            {card.subtitle}
                          </p>
                        )}
                      </div>
                    ) : cType === 'words' ? (
                      <div className="space-y-2 py-1">
                        <div className="flex flex-wrap justify-center gap-1.5">
                          {(wordTokens.length > 0 ? wordTokens : [card.title]).map(
                            (tok, i) => (
                              <span
                                key={`${tok}-${i}`}
                                className="font-hand rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)]/90 px-3 py-0.5 text-lg font-bold text-[var(--ink-primary)]"
                              >
                                {tok}
                              </span>
                            ),
                          )}
                        </div>
                        {card.subtitle && (
                          <p className="text-center text-xs leading-relaxed text-[var(--ink-secondary)]">
                            {card.subtitle}
                          </p>
                        )}
                      </div>
                    ) : cType === 'note' ? (
                      <div className="space-y-1.5 py-0.5">
                        <p className="font-hand text-xl font-bold leading-snug text-[var(--ink-primary)]">
                          {card.title}
                        </p>
                        {card.subtitle && (
                          <p className="whitespace-pre-line text-xs leading-relaxed text-[var(--ink-secondary)]">
                            {card.subtitle}
                          </p>
                        )}
                      </div>
                    ) : cType === 'today-list' ? (
                      <div className="space-y-2">
                        <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                          {card.title}
                        </h3>
                        {todaysTasks.length === 0 ? (
                          <p className="rounded-xl border border-dashed border-[var(--border-paper)] bg-[var(--bg-card)]/70 px-3 py-2.5 text-xs text-[var(--ink-muted)]">
                            {isId
                              ? 'Belum ada tugas hari ini di Rencana Harian.'
                              : 'No tasks for today in Daily Planner yet.'}
                          </p>
                        ) : (
                          <ul className="space-y-1.5">
                            {todaysTasks.map((task) => (
                              <li key={task.id}>
                                <button
                                  type="button"
                                  onClick={() => toggleDailyTaskFromBoard(task.id)}
                                  className="flex w-full items-start gap-2 rounded-xl border border-[var(--border-paper)]/70 bg-[var(--bg-card)]/85 px-2.5 py-1.5 text-left text-xs transition hover:bg-[var(--bg-card)]"
                                >
                                  <span
                                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md border ${
                                      task.completed
                                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                                        : 'border-[var(--border-paper)] bg-[var(--bg-paper)]'
                                    }`}
                                  >
                                    {task.completed && <Check className="h-2.5 w-2.5" />}
                                  </span>
                                  <span
                                    className={`flex-1 leading-snug ${
                                      task.completed
                                        ? 'text-[var(--ink-muted)] line-through'
                                        : 'text-[var(--ink-primary)]'
                                    }`}
                                  >
                                    {task.title}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ) : cType === 'calendar' ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                            {card.title}
                          </h3>
                          <span className="text-[11px] font-bold text-[var(--accent-primary)]">
                            {miniCal.monthLabel}
                          </span>
                        </div>
                        <div className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)]/85 p-2.5">
                          <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[var(--ink-muted)]">
                            {miniCal.weekdays.map((wd) => (
                              <span key={wd}>{wd}</span>
                            ))}
                          </div>
                          <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                            {Array.from({ length: miniCal.leadingBlanks }).map((_, i) => (
                              <span key={`blank-${i}`} />
                            ))}
                            {Array.from({ length: miniCal.daysInMonth }).map((_, i) => {
                              const day = i + 1;
                              const isToday = day === miniCal.todayDate;
                              const hasEvent = miniCal.eventDays.has(day);
                              return (
                                <span
                                  key={day}
                                  className={`relative flex h-6 items-center justify-center rounded-lg font-semibold ${
                                    isToday
                                      ? 'bg-[var(--accent-primary)] font-bold text-white'
                                      : 'text-[var(--ink-primary)]'
                                  }`}
                                >
                                  {day}
                                  {hasEvent && !isToday && (
                                    <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-[var(--accent-primary)]" />
                                  )}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : cType === 'affirmation' ? (
                      <div className="py-1">
                        <p className="font-hand text-xl font-bold leading-snug text-[var(--ink-primary)]">
                          “{card.title}”
                        </p>
                        {card.subtitle && (
                          <p className="mt-1.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                            — {card.subtitle}
                          </p>
                        )}
                      </div>
                    ) : savCard ? (
                      <div className="space-y-2.5">
                        <h3 className="text-sm font-bold leading-snug text-[var(--ink-primary)]">
                          {card.title}
                        </h3>
                        <div className="space-y-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)]/85 p-2.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-[var(--ink-primary)]">
                              {card.targetCurrency ?? 'Rp'} {formatNumber(card.targetCurrent ?? 0)}
                            </span>
                            <span className="text-[11px] text-[var(--ink-secondary)]">
                              / {card.targetCurrency ?? 'Rp'} {formatNumber(card.targetGoal ?? 0)}
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-paper)]">
                            <div
                              className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="text-right text-[10px] font-bold text-[var(--accent-primary)]">
                            {pct}%
                          </p>
                        </div>
                      </div>
                    ) : cntCard ? (
                      <div className="space-y-2.5">
                        <h3 className="text-sm font-bold leading-snug text-[var(--ink-primary)]">
                          {card.title}
                        </h3>
                        <div className="flex items-center justify-between rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)]/85 px-3 py-2">
                          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                            <CalendarClock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                            <span>{card.targetDate || (isId ? 'Belum diatur' : 'No date')}</span>
                          </span>
                          {countdownLabel && (
                            <span className="rounded-full bg-[var(--accent-primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink-primary)]">
                              {countdownLabel}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h3 className="text-sm font-bold leading-snug text-[var(--ink-primary)]">
                          {card.title}
                        </h3>
                        {card.subtitle && (
                          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                            {card.subtitle}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Card Footer Actions: Quick Recolor + Edit + Delete */}
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--border-paper)]/60 pt-2.5">
                      <div className="flex items-center gap-1">
                        {!isMinimalMono &&
                          VISION_COLORS.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => handleQuickRecolor(card.id, c.hex)}
                              aria-label={`${isId ? 'Ubah warna ke' : 'Change color to'} ${c.id}`}
                              className={`h-3.5 w-3.5 rounded-full border transition ${
                                card.color === c.hex
                                  ? 'scale-110 border-[var(--accent-primary)]'
                                  : 'border-[var(--border-paper)] opacity-80 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditCard(card)}
                          aria-label={isId ? 'Edit kartu' : 'Edit card'}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)]/90 text-[var(--ink-secondary)] hover:text-[var(--accent-primary)]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCard(card.id)}
                          aria-label={isId ? 'Hapus kartu impian' : 'Delete vision card'}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)]/90 text-[var(--ink-muted)] hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. Daily Affirmations Box */}
      <StationeryCard className="bg-[var(--bg-card)]/95">
        <h2 className="font-round mb-3 flex items-center gap-2 text-base font-bold text-[var(--ink-primary)]">
          <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
          <span>{isId ? 'Afirmasi Harian' : 'Daily Affirmations'}</span>
        </h2>

        <form onSubmit={handleAddAffirmation} className="mb-3 flex gap-2">
          <input
            type="text"
            value={affirmationInput}
            onChange={(e) => setAffirmationInput(e.target.value)}
            placeholder={
              isId
                ? 'Tambah kalimat positif pendek...'
                : 'Add a short positive affirmation...'
            }
            className="flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
          <button
            type="submit"
            disabled={!affirmationInput.trim()}
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isId ? 'Tambah' : 'Add'}</span>
          </button>
        </form>

        {vision.affirmations.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)]">
            {isId
              ? 'Belum ada afirmasi. Tulis satu kalimat penyemangat untuk dirimu hari ini.'
              : 'No affirmations yet. Write a gentle encouraging sentence for yourself.'}
          </p>
        ) : (
          <ul className="space-y-2">
            {vision.affirmations.map((aff) => (
              <li
                key={aff.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
              >
                <span className="font-medium">“{aff.text}”</span>
                <button
                  type="button"
                  onClick={() => handleDeleteAffirmation(aff.id)}
                  aria-label={isId ? 'Hapus afirmasi' : 'Delete affirmation'}
                  className="shrink-0 text-[var(--ink-muted)] hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </StationeryCard>
    </div>
  );
};
