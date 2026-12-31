import React, { useRef, useState } from 'react';
import {
  Check,
  ImagePlus,
  LayoutGrid,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { VisionBoardData, VisionCard, VisionCategory } from '../types';
import { StationeryCard } from '../components/ui/StationeryCard';

const VISION_CATEGORIES: { id: VisionCategory; en: string; idLabel: string }[] = [
  { id: 'career', en: 'Career', idLabel: 'Karier' },
  { id: 'health', en: 'Health', idLabel: 'Kesehatan' },
  { id: 'finance', en: 'Finance', idLabel: 'Keuangan' },
  { id: 'travel', en: 'Travel', idLabel: 'Liburan' },
  { id: 'self', en: 'Self', idLabel: 'Diri Sendiri' },
];

const VISION_COLORS = [
  { id: 'blush', hex: '#FDE8EE' },
  { id: 'butter', hex: '#FFF6DB' },
  { id: 'mint', hex: '#ECF6EE' },
  { id: 'sky', hex: '#E9F2FA' },
  { id: 'lavender', hex: '#F2ECFA' },
];

async function compressImageFile(file: File, maxDim = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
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
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export const VisionBoardPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const isNeutralTheme =
    user?.theme === 'minimal-mono' ||
    user?.theme === 'burgundy-rose' ||
    user?.theme === 'cloud-blue';

  const vision: VisionBoardData = planner.visionBoard ?? {
    wordOfTheYear: '',
    yearIntention: '',
    cards: [],
    affirmations: [],
  };

  const [cardTitle, setCardTitle] = useState('');
  const [cardCategory, setCardCategory] = useState<VisionCategory>('self');
  const [cardColor, setCardColor] = useState(VISION_COLORS[0].hex);
  const [cardImage, setCardImage] = useState<string | undefined>(undefined);
  const [affirmationInput, setAffirmationInput] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!user) return null;

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2500);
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

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 480);
      setCardImage(compressed);
    } catch {
      notify(isId ? 'Gagal memproses gambar.' : 'Could not load image.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cardTitle.trim();
    if (!trimmed) return;
    const newCard: VisionCard = {
      id: `vc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmed,
      category: cardCategory,
      color: cardColor,
      imageDataUrl: cardImage,
      createdAt: new Date().toISOString(),
    };
    updateVision((v) => ({
      ...v,
      cards: [newCard, ...v.cards],
    }));
    setCardTitle('');
    setCardImage(undefined);
    notify(isId ? 'Kartu impian ditambahkan!' : 'Dream card added!');
  };

  const handleDeleteCard = (id: string) => {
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

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
            <LayoutGrid className="h-5 w-5" strokeWidth={1.7} />
          </div>
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              Vision Board
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Kata kunci tahun ini, papan impian, dan afirmasi harian.'
                : 'Your Word of the Year, dream board, and daily affirmations.'}
            </p>
          </div>
        </div>

        {toast && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800">
            <Check className="h-3.5 w-3.5" />
            {toast}
          </span>
        )}
      </div>

      {/* 1. Word of the Year Card */}
      <StationeryCard className="bg-gradient-to-r from-[var(--bg-paper)] via-[var(--bg-soft)]/50 to-[var(--bg-card)]">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{isId ? 'Word of the Year' : 'Word of the Year'}</span>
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
              placeholder={isId ? 'Mis. Tenang, Konsisten, Mekar...' : 'e.g. Gentle, Bloom, Focus...'}
              className="font-hand w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-4 py-2.5 text-2xl font-bold text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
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
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        </div>
      </StationeryCard>

      {/* 2. Add Dream Card + Grid */}
      <StationeryCard>
        <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
          {isId ? 'Tambah Kartu Impian' : 'Add Dream Card'}
        </h2>
        <form onSubmit={handleAddCard} className="space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              value={cardTitle}
              onChange={(e) => setCardTitle(e.target.value)}
              placeholder={isId ? 'Judul impian atau target...' : 'Dream or vision title...'}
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {!isNeutralTheme && (
                <div className="flex items-center gap-1.5">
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

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]">
                <ImagePlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>{isId ? 'Upload Gambar' : 'Upload Image'}</span>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleImageSelect(e)}
                  className="sr-only"
                />
              </label>

              {cardImage && (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1 text-[11px] text-[var(--ink-secondary)]">
                  <span>{isId ? 'Gambar siap' : 'Image ready'}</span>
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

            <button
              type="submit"
              disabled={!cardTitle.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{isId ? 'Tambah ke Papan' : 'Add to Board'}</span>
            </button>
          </div>
        </form>
      </StationeryCard>

      {vision.cards.length === 0 ? (
        <StationeryCard>
          <div className="py-8 text-center">
            <LayoutGrid className="mx-auto h-9 w-9 text-[var(--ink-muted)]" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
              {isId ? 'Papan impian masih kosong' : 'Your vision board is empty'}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Tambahkan kartu impian pertamamu dengan warna pastel atau foto kecil.'
                : 'Add your first dream card with a pastel tint or small photo.'}
            </p>
          </div>
        </StationeryCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vision.cards.map((card) => (
            <div
              key={card.id}
              className="paper-card flex flex-col overflow-hidden"
              style={
                !isNeutralTheme && card.color
                  ? { backgroundColor: card.color }
                  : undefined
              }
            >
              {card.imageDataUrl && (
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-paper)] bg-[var(--bg-paper)]">
                  <img
                    src={card.imageDataUrl}
                    alt={card.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div>
                  <span className="inline-flex rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]">
                    {getCategoryLabel(card.category)}
                  </span>
                  <h3 className="mt-2 text-sm font-bold leading-snug text-[var(--ink-primary)]">
                    {card.title}
                  </h3>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDeleteCard(card.id)}
                    aria-label={isId ? 'Hapus kartu impian' : 'Delete vision card'}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Daily Affirmations Box */}
      <StationeryCard>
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
