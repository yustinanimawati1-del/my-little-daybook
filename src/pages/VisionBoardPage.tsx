import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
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
  RotateCcw,
  RotateCw,
  Sparkles,
  Sticker,
  StickyNote,
  Tag,
  Trash2,
  Wand2,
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
import {
  BUILT_IN_STICKERS,
  BuiltInStickerSvg,
} from '../components/vision/BuiltInStickers';
import { toLocalDateKey } from '../utils/dateUtils';

type VisionFilterGroup =
  | 'all'
  | 'photo'
  | 'sticker'
  | 'notes-words'
  | 'planner'
  | 'word-aff'
  | 'target';

interface CanvasRect {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
}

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
  { id: 'sticker', label: 'Sticker', idLabel: 'Sticker', icon: Sticker },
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

async function compressTransparentSticker(
  file: File,
  maxWidth = 320,
): Promise<{ dataUrl: string; width: number; height: number }> {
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
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const mime = file.type === 'image/webp' ? 'image/webp' : 'image/png';
        resolve({
          dataUrl: canvas.toDataURL(mime),
          width,
          height,
        });
      };
      img.onerror = () => reject(new Error('Invalid sticker image'));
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
  if (filter === 'sticker') return t === 'sticker';
  if (filter === 'notes-words') return t === 'note' || t === 'words';
  if (filter === 'planner') return t === 'today-list' || t === 'calendar';
  if (filter === 'word-aff') return t === 'word' || t === 'affirmation';
  if (filter === 'target') return isSavingsCard(card) || isCountdownCard(card);
  return true;
}

function getDefaultRect(card: VisionCard, index: number): CanvasRect {
  const t = card.type ?? 'photo';
  const defaultW = t === 'sticker' ? 104 : t === 'calendar' ? 270 : 250;
  const defaultH =
    t === 'sticker'
      ? 104
      : t === 'photo' && card.imageDataUrl
        ? 230
        : t === 'calendar'
          ? 245
          : t === 'today-list'
            ? 210
            : 165;
  const col = index % 3;
  const row = Math.floor(index / 3);
  return {
    x: card.x ?? 20 + col * 272,
    y: card.y ?? 24 + row * 215,
    width: card.width ?? defaultW,
    height: card.height ?? defaultH,
    rotation: card.rotation ?? (t === 'sticker' ? 0 : index % 2 === 0 ? -1 : 1),
    zIndex: card.zIndex ?? index + 1,
  };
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
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  // Live drag/resize state (60fps without hitting IndexedDB per move pixel)
  const [liveRect, setLiveRect] = useState<{ id: string; rect: Partial<CanvasRect> } | null>(
    null,
  );
  const interactionRef = useRef<{
    mode: 'drag' | 'resize';
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    keepAspect: boolean;
    aspect: number;
    minW: number;
    minH: number;
    pointerId: number;
  } | null>(null);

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
  const stickerFileRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  const filteredCards = useMemo(() => {
    return vision.cards.filter((c) => matchesFilter(c, filterGroup));
  }, [vision.cards, filterGroup]);

  const maxZIndex = useMemo(() => {
    return vision.cards.reduce((max, c, idx) => {
      const z = c.zIndex ?? idx + 1;
      return z > max ? z : max;
    }, 0);
  }, [vision.cards]);

  const canvasMinHeight = useMemo(() => {
    let maxBottom = 620;
    filteredCards.forEach((c, idx) => {
      const r = getDefaultRect(c, idx);
      const bottom = r.y + r.height + 64;
      if (bottom > maxBottom) maxBottom = bottom;
    });
    return maxBottom;
  }, [filteredCards]);

  // Live data for Today's List & Mini Calendar widgets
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
    const rawOffset = firstDay.getDay();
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

  const getNextPosition = (w = 250, h = 165) => {
    const cw = canvasRef.current?.clientWidth || 720;
    const count = vision.cards.length;
    const cols = Math.max(1, Math.floor((cw - 24) / (w + 18)));
    const col = count % cols;
    const row = Math.floor(count / cols);
    return {
      x: Math.max(12, Math.min(cw - w - 12, 18 + col * (w + 18))),
      y: 22 + row * (h + 18),
    };
  };

  const handleToolbarClick = (item: ToolbarItem) => {
    if (item.instant) {
      const w = item.id === 'calendar' ? 270 : 250;
      const h = item.id === 'calendar' ? 245 : 210;
      const pos = getNextPosition(w, h);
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
        x: pos.x,
        y: pos.y,
        width: w,
        height: h,
        rotation: 0,
        zIndex: maxZIndex + 1,
        createdAt: new Date().toISOString(),
      };
      updateVision((v) => ({
        ...v,
        cards: [...v.cards, newCard],
      }));
      setFilterGroup('all');
      setSelectedId(newCard.id);
      notify(
        isId ? `Kartu ${item.idLabel} ditambahkan!` : `${item.label} card added!`,
      );
      return;
    }

    setEditingId(null);
    setCardType(item.id);
    setComposerOpen(true);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      titleInputRef.current?.focus();
    }, 100);
  };

  const handleAddBuiltInSticker = (stickerId: string, label: string) => {
    const pos = getNextPosition(104, 104);
    const newSticker: VisionCard = {
      id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'sticker',
      title: label,
      stickerId,
      category: 'self',
      color: 'transparent',
      x: pos.x,
      y: pos.y,
      width: 104,
      height: 104,
      rotation: 0,
      zIndex: maxZIndex + 1,
      createdAt: new Date().toISOString(),
    };
    updateVision((v) => ({
      ...v,
      cards: [...v.cards, newSticker],
    }));
    setFilterGroup('all');
    setSelectedId(newSticker.id);
    setComposerOpen(false);
    notify(isId ? 'Stiker ditambahkan ke kanvas!' : 'Sticker added to canvas!');
  };

  const handleStickerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, width, height } = await compressTransparentSticker(file, 320);
      const displayW = Math.min(140, Math.max(84, width));
      const displayH = Math.max(64, Math.round(displayW * (height / Math.max(1, width))));
      const pos = getNextPosition(displayW, displayH);
      const newSticker: VisionCard = {
        id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'sticker',
        title: file.name.replace(/\.[^.]+$/, '') || 'Sticker',
        category: 'self',
        color: 'transparent',
        imageDataUrl: dataUrl,
        x: pos.x,
        y: pos.y,
        width: displayW,
        height: displayH,
        rotation: 0,
        zIndex: maxZIndex + 1,
        createdAt: new Date().toISOString(),
      };
      updateVision((v) => ({
        ...v,
        cards: [...v.cards, newSticker],
      }));
      setFilterGroup('all');
      setSelectedId(newSticker.id);
      setComposerOpen(false);
      notify(isId ? 'Stiker transparan ditambahkan!' : 'Transparent sticker added!');
    } catch {
      notify(isId ? 'Gagal memuat stiker PNG/WebP.' : 'Could not load PNG/WebP sticker.');
    } finally {
      if (stickerFileRef.current) stickerFileRef.current.value = '';
    }
  };

  const startEditCard = (card: VisionCard) => {
    const rawType: VisionCardType = card.type ?? 'photo';
    if (rawType === 'sticker') return;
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
    setComposerOpen(true);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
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
      setComposerOpen(false);
      notify(isId ? 'Kartu kolase diperbarui!' : 'Collage card updated!');
      return;
    }

    const defaultW = 250;
    const defaultH = resolvedImage ? 230 : 165;
    const pos = getNextPosition(defaultW, defaultH);
    const newCard: VisionCard = {
      id: `vc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      x: pos.x,
      y: pos.y,
      width: defaultW,
      height: defaultH,
      rotation: 0,
      zIndex: maxZIndex + 1,
      ...payload,
    };
    updateVision((v) => ({
      ...v,
      cards: [...v.cards, newCard],
    }));
    resetForm();
    setComposerOpen(false);
    setSelectedId(newCard.id);
    notify(isId ? 'Kartu ditambahkan ke kanvas!' : 'Card added to canvas!');
  };

  const handleQuickRecolor = (id: string, hex: string) => {
    updateVision((v) => ({
      ...v,
      cards: v.cards.map((c) => (c.id === id ? { ...c, color: hex } : c)),
    }));
  };

  const handleDeleteCard = (id: string) => {
    if (editingId === id) resetForm();
    if (selectedId === id) setSelectedId(null);
    updateVision((v) => ({
      ...v,
      cards: v.cards.filter((c) => c.id !== id),
    }));
  };

  const updateCardRect = (id: string, patch: Partial<CanvasRect>) => {
    updateVision((v) => ({
      ...v,
      cards: v.cards.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const handleAutoTidy = () => {
    const cw = Math.max(320, canvasRef.current?.clientWidth || 720);
    const pad = 16;
    let curX = pad;
    let curY = pad;
    let rowMaxH = 0;

    updateVision((v) => ({
      ...v,
      cards: v.cards.map((card, idx) => {
        const r = getDefaultRect(card, idx);
        const w = Math.min(r.width, cw - pad * 2);
        const h = r.height;
        if (curX + w > cw - pad && curX > pad) {
          curX = pad;
          curY += rowMaxH + pad;
          rowMaxH = 0;
        }
        const nextCard: VisionCard = {
          ...card,
          x: curX,
          y: curY,
          width: w,
          height: h,
          rotation: (card.type ?? 'photo') === 'sticker' ? r.rotation : idx % 2 === 0 ? -1 : 1,
          zIndex: idx + 1,
        };
        curX += w + pad;
        if (h > rowMaxH) rowMaxH = h;
        return nextCard;
      }),
    }));
    notify(isId ? 'Papan dirapikan!' : 'Board tidied!');
  };

  // Pointer Events: Drag & Resize
  const handleItemPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    card: VisionCard,
    rect: CanvasRect,
  ) => {
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('button, input, select, textarea, a, label')) {
      return;
    }
    e.stopPropagation();
    setSelectedId(card.id);
    const t = card.type ?? 'photo';
    const minW = t === 'sticker' ? 64 : 170;
    const minH = t === 'sticker' ? 64 : 100;

    e.currentTarget.setPointerCapture(e.pointerId);
    interactionRef.current = {
      mode: 'drag',
      id: card.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.x,
      origY: rect.y,
      origW: rect.width,
      origH: rect.height,
      keepAspect: false,
      aspect: rect.width / Math.max(1, rect.height),
      minW,
      minH,
      pointerId: e.pointerId,
    };
  };

  const handleResizePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    card: VisionCard,
    rect: CanvasRect,
  ) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedId(card.id);
    const t = card.type ?? 'photo';
    const keepAspect = t === 'sticker' || (t === 'photo' && Boolean(card.imageDataUrl));
    const minW = t === 'sticker' ? 64 : 170;
    const minH = t === 'sticker' ? 64 : 100;

    e.currentTarget.setPointerCapture(e.pointerId);
    interactionRef.current = {
      mode: 'resize',
      id: card.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.x,
      origY: rect.y,
      origW: rect.width,
      origH: rect.height,
      keepAspect,
      aspect: rect.width / Math.max(1, rect.height),
      minW,
      minH,
      pointerId: e.pointerId,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const active = interactionRef.current;
    if (!active || active.pointerId !== e.pointerId) return;
    const dx = e.clientX - active.startX;
    const dy = e.clientY - active.startY;

    if (active.mode === 'drag') {
      const cw = canvasRef.current?.clientWidth || 900;
      const nextX = Math.max(0, Math.min(cw - 48, Math.round(active.origX + dx)));
      const nextY = Math.max(0, Math.round(active.origY + dy));
      setLiveRect({ id: active.id, rect: { x: nextX, y: nextY } });
    } else {
      const nextW = Math.max(active.minW, Math.round(active.origW + dx));
      const nextH = active.keepAspect
        ? Math.max(active.minH, Math.round(nextW / Math.max(0.2, active.aspect)))
        : Math.max(active.minH, Math.round(active.origH + dy));
      setLiveRect({ id: active.id, rect: { width: nextW, height: nextH } });
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const active = interactionRef.current;
    if (!active || active.pointerId !== e.pointerId) return;
    const currentLive = liveRect?.id === active.id ? liveRect.rect : null;
    interactionRef.current = null;
    setLiveRect(null);
    if (currentLive) {
      updateCardRect(active.id, currentLive);
    }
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

  const getTapeColor = (hex?: string, index = 0) => {
    const match = VISION_COLORS.find((c) => c.hex === hex);
    if (match) return match.tape;
    return VISION_COLORS[index % VISION_COLORS.length].tape;
  };

  const countByGroup = (group: VisionFilterGroup) => {
    return vision.cards.filter((c) => matchesFilter(c, group)).length;
  };

  const selectedCard = selectedId
    ? vision.cards.find((c) => c.id === selectedId) ?? null
    : null;
  const selectedIndex = selectedCard
    ? vision.cards.findIndex((c) => c.id === selectedCard.id)
    : -1;
  const selectedRect =
    selectedCard && selectedIndex >= 0
      ? {
          ...getDefaultRect(selectedCard, selectedIndex),
          ...(liveRect?.id === selectedCard.id ? liveRect.rect : {}),
        }
      : null;

  const showComposerFields = cardType !== 'today-list' && cardType !== 'calendar';

  return (
    <div className="space-y-5">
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
                ? 'Geser bebas, ubah ukuran, putar kartu & tempel stiker transparan di papan kolasemu.'
                : 'Drag freely, resize, rotate cards & place transparent stickers on your collage canvas.'}
            </p>
          </div>
        </div>

        {toast && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800 shadow-xs">
            <Check className="h-3.5 w-3.5" />
            {toast}
          </span>
        )}
      </div>

      {/* Horizontal Scrollable Quick-Add Collage Toolbar */}
      <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)] p-2.5 shadow-xs">
        <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          {isId ? 'Tambah Kartu & Stiker (1 Klik)' : 'Quick Add Card & Sticker'}
        </p>
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1"
          role="toolbar"
          aria-label={isId ? 'Toolbar tambah kartu kolase' : 'Add collage card toolbar'}
        >
          {TOOLBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isSelected = composerOpen && !item.instant && cardType === item.id && !editingId;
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

      {/* Word of the Year Highlight Banner */}
      <StationeryCard className="bg-[var(--bg-card)]">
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

      {/* Collapsible Add / Edit Drawer (Cards or Transparent Stickers) */}
      {composerOpen && (
        <div ref={formRef}>
          <StationeryCard className="bg-[var(--bg-card)]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                {editingId
                  ? isId
                    ? 'Edit Kartu Kolase'
                    : 'Edit Collage Card'
                  : cardType === 'sticker'
                    ? isId
                      ? 'Pilih atau Upload Stiker Transparan'
                      : 'Pick or Upload Transparent Sticker'
                    : `${isId ? 'Buat Kartu' : 'Create Card'}: ${
                        TOOLBAR_ITEMS.find((i) => i.id === cardType)?.[
                          isId ? 'idLabel' : 'label'
                        ] ?? 'Photo'
                      }`}
              </h2>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setComposerOpen(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-3.5 w-3.5" />
                <span>{isId ? 'Tutup' : 'Close'}</span>
              </button>
            </div>

            {cardType === 'sticker' ? (
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-xs font-semibold text-[var(--ink-secondary)]">
                    {isId
                      ? 'Klik stiker bawaan (transparan tanpa kotak):'
                      : 'Tap a built-in transparent sticker:'}
                  </p>
                  <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
                    {BUILT_IN_STICKERS.map((stk) => (
                      <button
                        key={stk.id}
                        type="button"
                        onClick={() =>
                          handleAddBuiltInSticker(stk.id, isId ? stk.idLabel : stk.label)
                        }
                        className="flex flex-col items-center gap-1 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 transition hover:scale-105 hover:bg-[var(--bg-soft)]"
                      >
                        <div className="h-12 w-12">
                          <BuiltInStickerSvg stickerId={stk.id} />
                        </div>
                        <span className="text-[10px] font-bold text-[var(--ink-secondary)]">
                          {isId ? stk.idLabel : stk.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-3">
                  <div className="text-xs text-[var(--ink-secondary)]">
                    <p className="font-bold text-[var(--ink-primary)]">
                      {isId ? 'Upload Stiker PNG / WebP' : 'Upload PNG / WebP Sticker'}
                    </p>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      {isId
                        ? 'Transparansi dipertahankan otomatis (maks. lebar 320px).'
                        : 'Transparency preserved automatically (max width 320px).'}
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white shadow-xs hover:opacity-95">
                    <ImagePlus className="h-4 w-4" />
                    <span>{isId ? 'Pilih File PNG/WebP' : 'Choose PNG/WebP'}</span>
                    <input
                      ref={stickerFileRef}
                      type="file"
                      accept="image/png,image/webp,image/*"
                      onChange={(e) => void handleStickerUpload(e)}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitCard} className="space-y-3">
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
                          ? 'Tambah ke Kanvas'
                          : 'Add to Canvas'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </StationeryCard>
        </div>
      )}

      {/* Filter Pills + Rapikan Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', en: 'All', idLabel: 'Semua' },
              { id: 'photo', en: 'Photo', idLabel: 'Foto' },
              { id: 'sticker', en: 'Stickers', idLabel: 'Stiker' },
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
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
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

        <button
          type="button"
          onClick={handleAutoTidy}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-bold text-[var(--ink-primary)] shadow-2xs transition hover:bg-[var(--bg-soft)]"
          title={isId ? 'Susun ulang posisi item di papan' : 'Auto-arrange items on board'}
        >
          <Wand2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          <span>{isId ? 'Rapikan' : 'Tidy Up'}</span>
        </button>
      </div>

      {/* Interactive Pointer-Events Collage Canvas */}
      <div
        className="collage-grid-paper relative w-full overflow-x-auto rounded-3xl border border-[var(--border-paper)] shadow-xs"
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        onClick={() => setSelectedId(null)}
      >
        {/* Floating Mini-Toolbar for Selected Item */}
        {selectedCard && selectedRect && (
          <div
            className="sticky top-2.5 z-50 mx-auto mt-2.5 flex w-fit max-w-[95%] flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/95 px-3 py-1.5 shadow-md backdrop-blur-xs"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                updateCardRect(selectedCard.id, {
                  rotation: Math.max(-45, selectedRect.rotation - 10),
                })
              }
              aria-label={isId ? 'Putar -10 derajat' : 'Rotate -10 degrees'}
              title="-10°"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>-10°</span>
            </button>

            <span className="min-w-[34px] text-center text-[11px] font-bold text-[var(--ink-muted)]">
              {selectedRect.rotation}°
            </span>

            <button
              type="button"
              onClick={() =>
                updateCardRect(selectedCard.id, {
                  rotation: Math.min(45, selectedRect.rotation + 10),
                })
              }
              aria-label={isId ? 'Putar +10 derajat' : 'Rotate +10 degrees'}
              title="+10°"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>+10°</span>
            </button>

            <span className="mx-0.5 h-4 w-px bg-[var(--border-paper)]" />

            <button
              type="button"
              onClick={() =>
                updateCardRect(selectedCard.id, { zIndex: maxZIndex + 1 })
              }
              aria-label={isId ? 'Ke Depan' : 'Bring Forward'}
              title={isId ? 'Ke Depan' : 'Bring Forward'}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
            >
              <ArrowUpToLine className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span className="hidden sm:inline">{isId ? 'Ke Depan' : 'Front'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                updateCardRect(selectedCard.id, {
                  zIndex: Math.max(1, selectedRect.zIndex - 1),
                })
              }
              aria-label={isId ? 'Ke Belakang' : 'Send Backward'}
              title={isId ? 'Ke Belakang' : 'Send Backward'}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
            >
              <ArrowDownToLine className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
              <span className="hidden sm:inline">{isId ? 'Ke Belakang' : 'Back'}</span>
            </button>

            {(selectedCard.type ?? 'photo') !== 'sticker' && (
              <button
                type="button"
                onClick={() => startEditCard(selectedCard)}
                aria-label={isId ? 'Edit kartu' : 'Edit card'}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Edit</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleDeleteCard(selectedCard.id)}
              aria-label={isId ? 'Hapus item' : 'Delete item'}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isId ? 'Hapus' : 'Delete'}</span>
            </button>
          </div>
        )}

        {/* Canvas Stage */}
        <div
          ref={canvasRef}
          className="relative w-full min-w-[340px]"
          style={{ minHeight: `${canvasMinHeight}px` }}
        >
          {filteredCards.length === 0 ? (
            <div className="flex h-[360px] flex-col items-center justify-center px-4 text-center">
              <LayoutGrid className="h-10 w-10 text-[var(--ink-muted)]" strokeWidth={1.5} />
              <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
                {vision.cards.length === 0
                  ? isId
                    ? 'Kanvas kolase masih kosong'
                    : 'Your collage canvas is empty'
                  : isId
                    ? 'Belum ada item di kategori ini'
                    : 'No items in this filter yet'}
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                {isId
                  ? 'Ketuk tombol di toolbar atas untuk menambahkan kartu atau stiker transparan.'
                  : 'Tap any button in the toolbar above to add a card or transparent sticker.'}
              </p>
            </div>
          ) : (
            filteredCards.map((card, index) => {
              const cType: VisionCardType = card.type ?? 'photo';
              const baseRect = getDefaultRect(card, index);
              const rect: CanvasRect = {
                ...baseRect,
                ...(liveRect?.id === card.id ? liveRect.rect : {}),
              };
              const isSelected = selectedId === card.id;
              const isSticker = cType === 'sticker';
              const tapeBg = getTapeColor(card.color, index);
              const savCard = isSavingsCard(card);
              const cntCard = isCountdownCard(card);
              const showPhoto =
                cType === 'photo' && card.imageDataUrl && !failedImages[card.id];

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
                  onPointerDown={(e) => handleItemPointerDown(e, card, rect)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(card.id);
                  }}
                  style={{
                    position: 'absolute',
                    left: `${rect.x}px`,
                    top: `${rect.y}px`,
                    width: `${rect.width}px`,
                    minHeight: `${rect.height}px`,
                    height: isSticker ? `${rect.height}px` : undefined,
                    transform: `rotate(${rect.rotation}deg)`,
                    zIndex: rect.zIndex,
                    touchAction: 'none',
                  }}
                  className={`select-none transition-shadow ${
                    isSelected
                      ? 'rounded-2xl outline-2 outline-dashed outline-[var(--accent-primary)] outline-offset-4'
                      : 'cursor-grab active:cursor-grabbing'
                  }`}
                >
                  {isSticker ? (
                    /* Transparent Sticker: NO card/border/shadow/box background */
                    <div
                      className="flex h-full w-full items-center justify-center"
                      style={{ background: 'transparent' }}
                    >
                      {card.imageDataUrl ? (
                        <img
                          src={card.imageDataUrl}
                          alt={card.title}
                          draggable={false}
                          className="pointer-events-none h-full w-full object-contain"
                          style={{ background: 'transparent' }}
                        />
                      ) : (
                        <BuiltInStickerSvg
                          stickerId={card.stickerId}
                          className="pointer-events-none h-full w-full"
                        />
                      )}
                    </div>
                  ) : (
                    /* Collage Card */
                    <div className="relative pt-2">
                      {!isMinimalMono && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 left-1/2 z-10 h-3.5 w-14 -translate-x-1/2 -rotate-2 rounded-[2px] border-x-2 border-dotted border-white/70"
                          style={{ backgroundColor: tapeBg }}
                        />
                      )}

                      <div
                        className="vision-collage-card overflow-hidden rounded-2xl border border-[var(--border-paper)] shadow-[var(--shadow-paper)]"
                        style={
                          !isMinimalMono && card.color
                            ? ({ '--card-pastel': card.color } as React.CSSProperties)
                            : undefined
                        }
                      >
                        {showPhoto && (
                          <div className="w-full overflow-hidden border-b border-[var(--border-paper)] bg-[var(--bg-paper)] p-1.5 pb-0">
                            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl">
                              <img
                                src={card.imageDataUrl}
                                alt={card.title}
                                draggable={false}
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [card.id]: true }))
                                }
                                className="pointer-events-none h-full w-full object-cover"
                              />
                            </div>
                          </div>
                        )}

                        <div className="space-y-2.5 p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)]/90 px-2 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]">
                              <span>{getTypeLabel(card)}</span>
                            </span>
                            <span className="rounded-full bg-[var(--bg-card)]/75 px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-muted)]">
                              {getCategoryLabel(card.category)}
                            </span>
                          </div>

                          {cType === 'word' ? (
                            <div className="py-1 text-center">
                              <p className="font-hand text-3xl font-bold leading-tight text-[var(--ink-primary)]">
                                {card.title}
                              </p>
                              {card.subtitle && (
                                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                                  {card.subtitle}
                                </p>
                              )}
                            </div>
                          ) : cType === 'words' ? (
                            <div className="space-y-1.5 py-0.5">
                              <div className="flex flex-wrap justify-center gap-1">
                                {(wordTokens.length > 0 ? wordTokens : [card.title]).map(
                                  (tok, i) => (
                                    <span
                                      key={`${tok}-${i}`}
                                      className="font-hand rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)]/90 px-2.5 py-0.5 text-base font-bold text-[var(--ink-primary)]"
                                    >
                                      {tok}
                                    </span>
                                  ),
                                )}
                              </div>
                              {card.subtitle && (
                                <p className="text-center text-[11px] text-[var(--ink-secondary)]">
                                  {card.subtitle}
                                </p>
                              )}
                            </div>
                          ) : cType === 'note' ? (
                            <div className="space-y-1">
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
                            <div className="space-y-1.5">
                              <h3 className="text-xs font-bold text-[var(--ink-primary)]">
                                {card.title}
                              </h3>
                              {todaysTasks.length === 0 ? (
                                <p className="rounded-xl border border-dashed border-[var(--border-paper)] bg-[var(--bg-card)]/70 px-2.5 py-2 text-[11px] text-[var(--ink-muted)]">
                                  {isId
                                    ? 'Belum ada tugas hari ini.'
                                    : 'No tasks for today yet.'}
                                </p>
                              ) : (
                                <ul className="space-y-1">
                                  {todaysTasks.map((task) => (
                                    <li key={task.id}>
                                      <button
                                        type="button"
                                        onClick={() => toggleDailyTaskFromBoard(task.id)}
                                        className="flex w-full items-start gap-1.5 rounded-lg border border-[var(--border-paper)]/70 bg-[var(--bg-card)]/85 px-2 py-1 text-left text-[11px]"
                                      >
                                        <span
                                          className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                                            task.completed
                                              ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                                              : 'border-[var(--border-paper)] bg-[var(--bg-paper)]'
                                          }`}
                                        >
                                          {task.completed && <Check className="h-2.5 w-2.5" />}
                                        </span>
                                        <span
                                          className={`flex-1 leading-tight ${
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
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-1">
                                <h3 className="text-xs font-bold text-[var(--ink-primary)]">
                                  {card.title}
                                </h3>
                                <span className="text-[10px] font-bold text-[var(--accent-primary)]">
                                  {miniCal.monthLabel}
                                </span>
                              </div>
                              <div className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)]/85 p-2">
                                <div className="mb-1 grid grid-cols-7 gap-0.5 text-center text-[9px] font-bold text-[var(--ink-muted)]">
                                  {miniCal.weekdays.map((wd) => (
                                    <span key={wd}>{wd}</span>
                                  ))}
                                </div>
                                <div className="grid grid-cols-7 gap-0.5 text-center text-[10px]">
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
                                        className={`relative flex h-5 items-center justify-center rounded font-semibold ${
                                          isToday
                                            ? 'bg-[var(--accent-primary)] font-bold text-white'
                                            : 'text-[var(--ink-primary)]'
                                        }`}
                                      >
                                        {day}
                                        {hasEvent && !isToday && (
                                          <span className="absolute bottom-0 h-1 w-1 rounded-full bg-[var(--accent-primary)]" />
                                        )}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          ) : cType === 'affirmation' ? (
                            <div>
                              <p className="font-hand text-lg font-bold leading-snug text-[var(--ink-primary)]">
                                “{card.title}”
                              </p>
                              {card.subtitle && (
                                <p className="mt-1 text-[10px] font-semibold text-[var(--ink-muted)]">
                                  — {card.subtitle}
                                </p>
                              )}
                            </div>
                          ) : savCard ? (
                            <div className="space-y-2">
                              <h3 className="text-xs font-bold leading-snug text-[var(--ink-primary)]">
                                {card.title}
                              </h3>
                              <div className="space-y-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)]/85 p-2">
                                <div className="flex items-center justify-between gap-1 text-[11px]">
                                  <span className="font-bold text-[var(--ink-primary)]">
                                    {card.targetCurrency ?? 'Rp'} {formatNumber(card.targetCurrent ?? 0)}
                                  </span>
                                  <span className="text-[10px] text-[var(--ink-secondary)]">
                                    / {card.targetCurrency ?? 'Rp'} {formatNumber(card.targetGoal ?? 0)}
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-paper)]">
                                  <div
                                    className="h-full rounded-full bg-[var(--accent-primary)]"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <p className="text-right text-[10px] font-bold text-[var(--accent-primary)]">
                                  {pct}%
                                </p>
                              </div>
                            </div>
                          ) : cntCard ? (
                            <div className="space-y-2">
                              <h3 className="text-xs font-bold leading-snug text-[var(--ink-primary)]">
                                {card.title}
                              </h3>
                              <div className="flex items-center justify-between rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)]/85 px-2.5 py-1.5">
                                <span className="inline-flex items-center gap-1 text-[10px] text-[var(--ink-secondary)]">
                                  <CalendarClock className="h-3 w-3 text-[var(--accent-primary)]" />
                                  <span>{card.targetDate || (isId ? 'Belum diatur' : 'No date')}</span>
                                </span>
                                {countdownLabel && (
                                  <span className="rounded-full bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-primary)]">
                                    {countdownLabel}
                                  </span>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <h3 className="text-xs font-bold leading-snug text-[var(--ink-primary)]">
                                {card.title}
                              </h3>
                              {card.subtitle && (
                                <p className="mt-1 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                                  {card.subtitle}
                                </p>
                              )}
                            </div>
                          )}

                          {/* Quick Pastel Recolor Dots */}
                          {!isMinimalMono && (
                            <div className="flex items-center gap-1 border-t border-[var(--border-paper)]/50 pt-1.5">
                              {VISION_COLORS.map((c) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => handleQuickRecolor(card.id, c.hex)}
                                  aria-label={`${isId ? 'Ubah warna ke' : 'Change color to'} ${c.id}`}
                                  className={`h-3 w-3 rounded-full border transition ${
                                    card.color === c.hex
                                      ? 'scale-110 border-[var(--accent-primary)]'
                                      : 'border-[var(--border-paper)] opacity-80 hover:opacity-100'
                                  }`}
                                  style={{ backgroundColor: c.hex }}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bottom-Right Resize Handle (shown when selected) */}
                  {isSelected && (
                    <button
                      type="button"
                      onPointerDown={(e) => handleResizePointerDown(e, card, rect)}
                      aria-label={isId ? 'Ubah ukuran' : 'Resize item'}
                      style={{ touchAction: 'none' }}
                      className="absolute -right-2 -bottom-2 z-30 flex h-5 w-5 cursor-nwse-resize items-center justify-center rounded-full border-2 border-white bg-[var(--accent-primary)] shadow-sm"
                    />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Daily Affirmations Box */}
      <StationeryCard className="bg-[var(--bg-card)]">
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
