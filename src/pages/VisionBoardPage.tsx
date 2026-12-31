import React, { useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  Check,
  ImagePlus,
  LayoutGrid,
  Link2,
  Pencil,
  Plus,
  Quote,
  Sparkles,
  Target,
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

type VisionTypeFilter = 'all' | VisionCardType;

const VISION_CATEGORIES: { id: VisionCategory; en: string; idLabel: string }[] = [
  { id: 'self', en: 'Self', idLabel: 'Diri Sendiri' },
  { id: 'career', en: 'Career', idLabel: 'Karier' },
  { id: 'health', en: 'Health', idLabel: 'Kesehatan' },
  { id: 'finance', en: 'Finance', idLabel: 'Keuangan' },
  { id: 'travel', en: 'Travel', idLabel: 'Liburan' },
];

const CARD_TYPES: {
  id: VisionCardType;
  en: string;
  idLabel: string;
}[] = [
  { id: 'photo', en: 'Photo / Dream', idLabel: 'Foto Impian' },
  { id: 'word', en: 'Word of the Year', idLabel: 'Word of the Year' },
  { id: 'affirmation', en: 'Affirmation', idLabel: 'Afirmasi' },
  { id: 'target', en: 'Target / Countdown', idLabel: 'Target' },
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

  const [typeFilter, setTypeFilter] = useState<VisionTypeFilter>('all');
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
  const [targetMode, setTargetMode] = useState<'savings' | 'countdown'>('savings');
  const [targetCurrent, setTargetCurrent] = useState('');
  const [targetGoal, setTargetGoal] = useState('');
  const [targetCurrency, setTargetCurrency] = useState('Rp');
  const [targetDate, setTargetDate] = useState('');

  const [affirmationInput, setAffirmationInput] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const fileRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLDivElement | null>(null);

  const filteredCards = useMemo(() => {
    if (typeFilter === 'all') return vision.cards;
    return vision.cards.filter((c) => (c.type ?? 'photo') === typeFilter);
  }, [vision.cards, typeFilter]);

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

  const startEditCard = (card: VisionCard) => {
    const resolvedType: VisionCardType = card.type ?? 'photo';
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
    setTargetMode(card.targetMode ?? 'savings');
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

    const payload: Omit<VisionCard, 'id' | 'createdAt'> = {
      type: cardType,
      title: trimmed,
      subtitle: cardSubtitle.trim() || undefined,
      category: cardCategory,
      color: cardColor,
      imageDataUrl: resolvedImage,
      targetMode: cardType === 'target' ? targetMode : undefined,
      targetCurrent:
        cardType === 'target' && targetMode === 'savings'
          ? Math.max(0, Number(targetCurrent) || 0)
          : undefined,
      targetGoal:
        cardType === 'target' && targetMode === 'savings'
          ? Math.max(1, Number(targetGoal) || 1)
          : undefined,
      targetCurrency:
        cardType === 'target' && targetMode === 'savings'
          ? targetCurrency.trim() || 'Rp'
          : undefined,
      targetDate:
        cardType === 'target' && targetMode === 'countdown'
          ? targetDate || undefined
          : undefined,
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

  const getTypeLabel = (t: VisionCardType) => {
    const found = CARD_TYPES.find((c) => c.id === t);
    if (!found) return t;
    return isId ? found.idLabel : found.en;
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

  const countByType = (t: VisionTypeFilter) => {
    if (t === 'all') return vision.cards.length;
    return vision.cards.filter((c) => (c.type ?? 'photo') === t).length;
  };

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
                ? 'Papan kolase impian, Word of the Year, afirmasi, dan targetmu.'
                : 'Your cozy collage of dreams, Word of the Year, affirmations, and targets.'}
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
                : isId
                  ? 'Tambah ke Papan Kolase'
                  : 'Add to Collage Board'}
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

          {/* 4 Card Type Selector */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            {CARD_TYPES.map((ct) => {
              const active = cardType === ct.id;
              return (
                <button
                  key={ct.id}
                  type="button"
                  onClick={() => setCardType(ct.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                      : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                  }`}
                >
                  {isId ? ct.idLabel : ct.en}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmitCard} className="space-y-3">
            {/* Title + Category */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={cardTitle}
                onChange={(e) => setCardTitle(e.target.value)}
                placeholder={
                  cardType === 'word'
                    ? isId
                      ? 'Kata utama (mis. Calm · Bloom)...'
                      : 'Main word (e.g. Calm · Bloom)...'
                    : cardType === 'affirmation'
                      ? isId
                        ? 'Tulis kalimat afirmasi atau quote...'
                        : 'Write your affirmation or quote...'
                      : cardType === 'target'
                        ? isId
                          ? 'Nama target (mis. Tabungan Liburan)...'
                          : 'Target name (e.g. Vacation Fund)...'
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

            {/* Optional Subtitle / Intention / Note for photo, word, affirmation */}
            {cardType !== 'target' && (
              <input
                type="text"
                value={cardSubtitle}
                onChange={(e) => setCardSubtitle(e.target.value)}
                placeholder={
                  cardType === 'word'
                    ? isId
                      ? 'Kalimat niat tahun ini (opsional)...'
                      : 'Yearly intention sentence (optional)...'
                    : cardType === 'affirmation'
                      ? isId
                        ? 'Catatan kecil / sumber quote (opsional)...'
                        : 'Small note / author (optional)...'
                      : isId
                        ? 'Caption singkat di bawah kartu (opsional)...'
                        : 'Short caption (optional)...'
                }
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
              />
            )}

            {/* Target-specific fields */}
            {cardType === 'target' && (
              <div className="space-y-2.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)]/70 p-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setTargetMode('savings')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold ${
                      targetMode === 'savings'
                        ? 'bg-[var(--accent-secondary)] text-white'
                        : 'border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {isId ? 'Target Tabungan (Angka)' : 'Savings Progress'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetMode('countdown')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold ${
                      targetMode === 'countdown'
                        ? 'bg-[var(--accent-secondary)] text-white'
                        : 'border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {isId ? 'Countdown Tanggal Impian' : 'Dream Date Countdown'}
                  </button>
                </div>

                {targetMode === 'savings' ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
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
                      placeholder={isId ? 'Terkumpul (mis. 1500000)' : 'Current (e.g. 1500)'}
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
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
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
              </div>
            )}

            {/* Photo upload or URL (only for 'photo' type, completely optional) */}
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
            { id: 'word', en: 'Word of the Year', idLabel: 'Word of the Year' },
            { id: 'affirmation', en: 'Affirmation', idLabel: 'Afirmasi' },
            { id: 'target', en: 'Target', idLabel: 'Target' },
          ] as { id: VisionTypeFilter; en: string; idLabel: string }[]
        ).map((f) => {
          const active = typeFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setTypeFilter(f.id)}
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
                {countByType(f.id)}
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
                ? 'Tambahkan kartu foto impian, Word of the Year, afirmasi, atau targetmu.'
                : 'Add a photo dream card, Word of the Year, affirmation, or target above.'}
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

            const pct =
              cType === 'target' && card.targetMode !== 'countdown' && card.targetGoal
                ? Math.min(
                    100,
                    Math.round(((card.targetCurrent ?? 0) / Math.max(1, card.targetGoal)) * 100),
                  )
                : 0;
            const countdownLabel =
              cType === 'target' && card.targetMode === 'countdown'
                ? getTargetCountdown(card.targetDate, isId)
                : null;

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
                        {cType === 'affirmation' && <Quote className="h-2.5 w-2.5 text-[var(--accent-primary)]" />}
                        {cType === 'target' && <Target className="h-2.5 w-2.5 text-[var(--accent-primary)]" />}
                        <span>{getTypeLabel(cType)}</span>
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
                    ) : cType === 'target' ? (
                      <div className="space-y-2.5">
                        <h3 className="text-sm font-bold leading-snug text-[var(--ink-primary)]">
                          {card.title}
                        </h3>
                        {card.targetMode === 'countdown' ? (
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
                        ) : (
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
                        )}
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
