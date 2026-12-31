import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Eraser,
  Eye,
  Highlighter,
  ImagePlus,
  Move,
  PenTool,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Stamp,
  Sticker,
  Trash2,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  BookDecorItem,
  BookFontStyle,
  BookHighlight,
  BookHighlightColor,
  BookJournalEntry,
  BookPaperStyle,
  BookPhotoPosition,
  StudentStroke,
} from '../types';
import { BookSketchCanvas, type BookDrawTool } from '../components/book/BookSketchCanvas';
import { BUILTIN_STICKERS } from '../data/builtinStickers';
import { BOOK_STAMPS, STAMP_INK_COLORS } from '../data/bookStamps';
import { parseLocalDateKey, toLocalDateKey } from '../utils/dateUtils';

const PROMPTS_EN = [
  'What helped you feel settled today?',
  'Write one small kindness you noticed today.',
  'What is one quiet moment you want to remember?',
  'What felt lighter today than yesterday?',
  'What are you gently looking forward to tomorrow?',
];

const PROMPTS_ID = [
  'Apa yang membuat hatimu terasa tenang hari ini?',
  'Tulis satu kebaikan kecil yang kamu temui hari ini.',
  'Momen sunyi apa yang ingin kamu ingat dari hari ini?',
  'Hal apa yang terasa lebih ringan hari ini?',
  'Hal baik apa yang kamu nantikan besok?',
];

const MOODS = [
  { id: 'Calm', idLabel: 'Tenang' },
  { id: 'Cozy', idLabel: 'Nyaman' },
  { id: 'Happy', idLabel: 'Senang' },
  { id: 'Grateful', idLabel: 'Bersyukur' },
  { id: 'Reflective', idLabel: 'Reflektif' },
];

const HIGHLIGHT_COLORS: { id: BookHighlightColor; cls: string; swatch: string }[] = [
  { id: 'yellow', cls: 'book-highlight-yellow', swatch: '#FDE68A' },
  { id: 'mint', cls: 'book-highlight-mint', swatch: '#BBF7D0' },
  { id: 'pink', cls: 'book-highlight-pink', swatch: '#FBCFE8' },
  { id: 'blue', cls: 'book-highlight-blue', swatch: '#BFDBFE' },
];

async function compressPolaroid(file: File, maxDim = 480): Promise<string> {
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
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function renderHighlightedParagraphs(text: string, highlights: BookHighlight[]) {
  if (!text.trim()) return null;
  return text.split('\n').map((para, pIdx) => {
    if (!para.trim()) return <div key={pIdx} className="h-3" />;

    let segments: { str: string; color?: BookHighlightColor }[] = [{ str: para }];
    for (const hl of highlights) {
      if (!hl.text.trim()) continue;
      const nextSegments: typeof segments = [];
      for (const seg of segments) {
        if (seg.color) {
          nextSegments.push(seg);
          continue;
        }
        const idx = seg.str.toLowerCase().indexOf(hl.text.toLowerCase());
        if (idx === -1) {
          nextSegments.push(seg);
        } else {
          if (idx > 0) nextSegments.push({ str: seg.str.slice(0, idx) });
          nextSegments.push({
            str: seg.str.slice(idx, idx + hl.text.length),
            color: hl.color,
          });
          if (idx + hl.text.length < seg.str.length) {
            nextSegments.push({ str: seg.str.slice(idx + hl.text.length) });
          }
        }
      }
      segments = nextSegments;
    }

    return (
      <p key={pIdx} className="mb-3 leading-relaxed">
        {segments.map((seg, sIdx) =>
          seg.color ? (
            <mark key={sIdx} className={`book-highlight-${seg.color}`}>
              {seg.str}
            </mark>
          ) : (
            <React.Fragment key={sIdx}>{seg.str}</React.Fragment>
          ),
        )}
      </p>
    );
  });
}

export const BookJournalPage: React.FC = () => {
  const { user, language, locale, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const entries = planner.bookJournalEntries ?? [];

  const [currentIdx, setCurrentIdx] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [highlightOpen, setHighlightOpen] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);
  const [drawOpen, setDrawOpen] = useState(false);
  const [drawTool, setDrawTool] = useState<BookDrawTool>('pen');
  const [drawColor, setDrawColor] = useState(user?.darkMode ? '#F3ECE6' : '#2B211E');
  const [drawWidth, setDrawWidth] = useState(3.2);
  const [stylusOnly, setStylusOnly] = useState(false);
  const [strokeUndo, setStrokeUndo] = useState<
    Record<string, { left: StudentStroke[][]; right: StudentStroke[][] }>
  >({});
  const [hlText, setHlText] = useState('');
  const [hlColor, setHlColor] = useState<BookHighlightColor>('mint');
  const [decorOpen, setDecorOpen] = useState(false);
  const [decorTab, setDecorTab] = useState<'stamp' | 'sticker'>('stamp');
  const [stampColor, setStampColor] = useState(STAMP_INK_COLORS[0].hex);
  const [stickerCat, setStickerCat] = useState<string>('All');
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [dragPreview, setDragPreview] = useState<{ target: string; x: number; y: number } | null>(null);
  const dragSessionRef = useRef<{
    target: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const spreadRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt)),
    [entries],
  );

  if (!user) return null;

  const safeIdx = sortedEntries.length > 0 ? Math.min(currentIdx, sortedEntries.length - 1) : 0;
  const activeEntry: BookJournalEntry | null = sortedEntries[safeIdx] ?? null;

  const createNewEntry = () => {
    const todayKey = toLocalDateKey(new Date());
    const prompts = isId ? PROMPTS_ID : PROMPTS_EN;
    const prompt = prompts[Math.floor(Math.random() * prompts.length)];
    const newEntry: BookJournalEntry = {
      id: `bj-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      date: todayKey,
      title: isId ? 'Hari yang tenang' : 'A quiet new page',
      prompt,
      leftContent: '',
      rightContent: '',
      mood: 'Calm',
      paperStyle: 'grid',
      fontStyle: 'typewriter',
      highlights: [],
      updatedAt: new Date().toISOString(),
    };
    updatePlanner((prev) => ({
      ...prev,
      bookJournalEntries: [newEntry, ...(prev.bookJournalEntries ?? [])],
    }));
    setCurrentIdx(0);
    setEditMode(true);
  };

  const updateActive = (partial: Partial<BookJournalEntry>) => {
    if (!activeEntry) return;
    updatePlanner((prev) => ({
      ...prev,
      bookJournalEntries: (prev.bookJournalEntries ?? []).map((e) =>
        e.id === activeEntry.id
          ? { ...e, ...partial, updatedAt: new Date().toISOString() }
          : e,
      ),
    }));
  };

  const deleteActive = () => {
    if (!activeEntry) return;
    updatePlanner((prev) => ({
      ...prev,
      bookJournalEntries: (prev.bookJournalEntries ?? []).filter(
        (e) => e.id !== activeEntry.id,
      ),
    }));
    setCurrentIdx((i) => Math.max(0, i - 1));
    setEditMode(false);
  };

  const handleAddHighlight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEntry || !hlText.trim()) return;
    const nextHl: BookHighlight = {
      id: `hl-${Date.now()}`,
      text: hlText.trim(),
      color: hlColor,
    };
    updateActive({ highlights: [...activeEntry.highlights, nextHl] });
    setHlText('');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeEntry) return;
    try {
      const dataUrl = await compressPolaroid(file, 480);
      updateActive({
        photoDataUrl: dataUrl,
        photoPosition: activeEntry.photoPosition ?? { x: 75, y: 60, rotation: -2, scale: 1 },
      });
      setSelectedTarget('photo');
    } finally {
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const getPhotoPos = (): BookPhotoPosition =>
    activeEntry?.photoPosition ?? { x: 75, y: 60, rotation: -2, scale: 1 };

  const updatePhotoPos = (partial: Partial<BookPhotoPosition>) => {
    const cur = getPhotoPos();
    updateActive({ photoPosition: { ...cur, ...partial } });
  };

  const addDecorItem = (kind: 'stamp' | 'sticker', itemId: string, tint?: string) => {
    if (!activeEntry) return;
    const existing = activeEntry.decorItems ?? [];
    const offset = (existing.length % 5) * 4;
    const item: BookDecorItem = {
      id: `bd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      itemId,
      x: Math.min(82, 32 + offset * 2.5),
      y: Math.min(78, 36 + offset * 2),
      scale: 1,
      rotation: kind === 'stamp' ? -6 + (existing.length % 4) * 4 : 0,
      tint,
    };
    updateActive({ decorItems: [...existing, item] });
    setSelectedTarget(item.id);
  };

  const updateDecorItem = (id: string, partial: Partial<BookDecorItem>) => {
    if (!activeEntry) return;
    updateActive({
      decorItems: (activeEntry.decorItems ?? []).map((it) => (it.id === id ? { ...it, ...partial } : it)),
    });
  };

  const deleteDecorItem = (id: string) => {
    if (!activeEntry) return;
    updateActive({
      decorItems: (activeEntry.decorItems ?? []).filter((it) => it.id !== id),
    });
    if (selectedTarget === id) setSelectedTarget(null);
  };

  const duplicateDecorItem = (item: BookDecorItem) => {
    if (!activeEntry) return;
    const copy: BookDecorItem = {
      ...item,
      id: `bd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x: Math.min(88, item.x + 5),
      y: Math.min(88, item.y + 5),
    };
    updateActive({ decorItems: [...(activeEntry.decorItems ?? []), copy] });
    setSelectedTarget(copy.id);
  };

  const handleItemPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    target: string,
    origX: number,
    origY: number,
  ) => {
    if (drawOpen) return;
    e.stopPropagation();
    setSelectedTarget(target);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragSessionRef.current = {
      target,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX,
      origY,
      moved: false,
    };
    setDragPreview({ target, x: origX, y: origY });
  };

  const handleItemPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const sess = dragSessionRef.current;
    const spread = spreadRef.current;
    if (!sess || !spread) return;
    const rect = spread.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = e.clientX - sess.startClientX;
    const dy = e.clientY - sess.startClientY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      sess.moved = true;
    }
    const nextX = Math.max(8, Math.min(92, sess.origX + (dx / rect.width) * 100));
    const nextY = Math.max(8, Math.min(92, sess.origY + (dy / rect.height) * 100));
    setDragPreview({ target: sess.target, x: nextX, y: nextY });
  };

  const handleItemPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const sess = dragSessionRef.current;
    if (!sess) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if not captured
    }
    if (sess.moved && dragPreview && dragPreview.target === sess.target) {
      if (sess.target === 'photo') {
        updatePhotoPos({ x: dragPreview.x, y: dragPreview.y });
      } else {
        updateDecorItem(sess.target, { x: dragPreview.x, y: dragPreview.y });
      }
    }
    dragSessionRef.current = null;
    setDragPreview(null);
  };

  const paperClass = (style: BookPaperStyle) => {
    if (style === 'grid') return 'book-paper-grid';
    if (style === 'lined') return 'book-paper-lined';
    return 'bg-[var(--bg-card)]';
  };

  const fontClass = (font: BookFontStyle) => {
    if (font === 'typewriter') return 'font-typewriter';
    if (font === 'handwritten') return 'font-hand text-lg';
    return 'font-round';
  };

  const dateObj = activeEntry ? parseLocalDateKey(activeEntry.date) : new Date();
  const dayNum = String(dateObj.getDate());
  const monthYear = dateObj.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  const weekday = dateObj.toLocaleDateString(locale, { weekday: 'long' });

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
            <BookOpenText className="h-5 w-5" strokeWidth={1.7} />
          </div>
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {isId ? 'Jurnal Buku' : 'Book Journal'}
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Jurnal yang terbuka seperti buku nyata — balik halaman, stabilo kalimat penting, & simpan kenangan.'
                : 'Journals that open like real books — flip pages, highlight what matters, & keep small memories.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {sortedEntries.length > 0 && (
            <span className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1 text-xs font-bold text-[var(--ink-secondary)]">
              {isId
                ? `Halaman ${safeIdx + 1} dari ${sortedEntries.length}`
                : `Page ${safeIdx + 1} of ${sortedEntries.length}`}
            </span>
          )}
          <button
            type="button"
            onClick={createNewEntry}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:opacity-95"
          >
            <Plus className="h-4 w-4" />
            <span>{isId ? 'Entri Baru' : 'New Entry'}</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {!activeEntry ? (
        <div className="paper-card mx-auto max-w-xl p-10 text-center">
          <BookOpenText className="mx-auto h-12 w-12 text-[var(--accent-primary)]" strokeWidth={1.5} />
          <h2 className="font-hand mt-3 text-3xl font-bold text-[var(--ink-primary)]">
            {isId ? 'Buka Halaman Pertama Bukumu' : 'Open Your First Book Page'}
          </h2>
          <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
            {isId
              ? 'Mulai menulis cerita harianmu di halaman kertas kotak-kotak atau bergaris.'
              : 'Start writing your everyday stories on cozy grid or lined book pages.'}
          </p>
          <button
            type="button"
            onClick={createNewEntry}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-bold text-white shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>{isId ? 'Tulis Halaman Pertama' : 'Write First Page'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Open Book Cover & 2-Page Spread */}
          <div className="relative mx-auto max-w-5xl rounded-3xl border-2 border-[var(--border-paper)] bg-[var(--bg-soft)]/70 p-2.5 shadow-md sm:p-4">
            {/* Left/Right Page Flip Controls */}
            {sortedEntries.length > 1 && (
              <>
                <button
                  type="button"
                  disabled={safeIdx <= 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  aria-label="Previous page"
                  className="absolute top-1/2 left-1 z-20 -translate-y-1/2 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] p-2 text-[var(--ink-primary)] shadow-sm transition hover:bg-[var(--bg-soft)] disabled:opacity-30 sm:-left-3"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={safeIdx >= sortedEntries.length - 1}
                  onClick={() => setCurrentIdx((i) => Math.min(sortedEntries.length - 1, i + 1))}
                  aria-label="Next page"
                  className="absolute top-1/2 right-1 z-20 -translate-y-1/2 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] p-2 text-[var(--ink-primary)] shadow-sm transition hover:bg-[var(--bg-soft)] disabled:opacity-30 sm:-right-3"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}

            {/* 2-Page Book Spread */}
            <div
              ref={spreadRef}
              onClick={() => setSelectedTarget(null)}
              className="relative grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border-paper)] md:grid-cols-2"
            >
              {/* Center Spine Shadow on Desktop/Tablet */}
              <div className="book-spine-shadow pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-8 -translate-x-1/2 md:block" />

              {/* LEFT PAGE */}
              <div
                className={`${paperClass(activeEntry.paperStyle)} relative flex min-h-[380px] flex-col justify-between border-b border-[var(--border-paper)] p-5 sm:min-h-[460px] sm:p-8 md:border-r md:border-b-0`}
              >
                <BookSketchCanvas
                  strokes={activeEntry.leftStrokes ?? []}
                  active={drawOpen}
                  tool={drawTool}
                  color={drawColor}
                  width={drawWidth}
                  stylusOnly={stylusOnly}
                  onCommitStrokes={(next, prev) => {
                    setStrokeUndo((u) => {
                      const cur = u[activeEntry.id] ?? { left: [], right: [] };
                      return {
                        ...u,
                        [activeEntry.id]: { ...cur, left: [...cur.left.slice(-20), prev] },
                      };
                    });
                    updateActive({ leftStrokes: next });
                  }}
                />
                <div>
                  {/* Date & Mood Row */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="font-typewriter text-4xl font-bold leading-none text-[var(--ink-primary)]">
                        {dayNum}
                      </span>
                      <div className="text-[11px] leading-tight text-[var(--ink-secondary)]">
                        <div className="font-bold text-[var(--ink-primary)]">{monthYear}</div>
                        <div>{weekday}</div>
                      </div>
                    </div>

                    <select
                      value={activeEntry.mood}
                      onChange={(e) => updateActive({ mood: e.target.value })}
                      className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)]"
                    >
                      {MOODS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {isId ? m.idLabel : m.id}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Entry Date & Title */}
                  {editMode ? (
                    <div className="mt-3 space-y-2">
                      <input
                        type="date"
                        value={activeEntry.date}
                        onChange={(e) => updateActive({ date: e.target.value })}
                        className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-xs text-[var(--ink-primary)]"
                      />
                      <input
                        type="text"
                        value={activeEntry.title}
                        onChange={(e) => updateActive({ title: e.target.value })}
                        placeholder={isId ? 'Judul halaman...' : 'Page title...'}
                        className={`${fontClass(activeEntry.fontStyle)} w-full rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-lg font-bold text-[var(--ink-primary)]`}
                      />
                    </div>
                  ) : (
                    <h2
                      className={`${fontClass(activeEntry.fontStyle)} mt-4 text-xl font-bold text-[var(--ink-primary)]`}
                    >
                      {activeEntry.title || (isId ? 'Tanpa Judul' : 'Untitled')}
                    </h2>
                  )}

                  {/* Daily Prompt */}
                  <div className="mt-2.5 flex items-center justify-between gap-2 text-xs italic text-[var(--ink-secondary)]">
                    <span>“{activeEntry.prompt}”</span>
                    {editMode && (
                      <button
                        type="button"
                        onClick={() => {
                          const list = isId ? PROMPTS_ID : PROMPTS_EN;
                          const next = list[Math.floor(Math.random() * list.length)];
                          updateActive({ prompt: next });
                        }}
                        title={isId ? 'Ganti prompt' : 'Shuffle prompt'}
                        className="shrink-0 rounded-md p-1 hover:bg-[var(--bg-soft)]"
                      >
                        <RefreshCw className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  {/* Left Page Content */}
                  <div className={`mt-4 text-sm text-[var(--ink-primary)] ${fontClass(activeEntry.fontStyle)}`}>
                    {editMode ? (
                      <textarea
                        rows={9}
                        value={activeEntry.leftContent}
                        onChange={(e) => updateActive({ leftContent: e.target.value })}
                        placeholder={
                          isId
                            ? 'Tulis ceritamu di halaman kiri...'
                            : 'Write your thoughts on the left page...'
                        }
                        className="w-full resize-none rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)]/80 p-3 text-sm leading-relaxed text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                      />
                    ) : activeEntry.leftContent.trim() ? (
                      renderHighlightedParagraphs(activeEntry.leftContent, activeEntry.highlights)
                    ) : (
                      <p className="italic text-[var(--ink-muted)]">
                        {isId
                          ? 'Klik tombol "Tulis" di bawah untuk mulai menulis...'
                          : 'Click "Write" below to start writing...'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 text-[10px] font-semibold text-[var(--ink-muted)]">
                  {safeIdx * 2 + 1}
                </div>
              </div>

              {/* RIGHT PAGE */}
              <div
                className={`${paperClass(activeEntry.paperStyle)} relative flex min-h-[380px] flex-col justify-between p-5 sm:min-h-[460px] sm:p-8`}
              >
                <BookSketchCanvas
                  strokes={activeEntry.rightStrokes ?? []}
                  active={drawOpen}
                  tool={drawTool}
                  color={drawColor}
                  width={drawWidth}
                  stylusOnly={stylusOnly}
                  onCommitStrokes={(next, prev) => {
                    setStrokeUndo((u) => {
                      const cur = u[activeEntry.id] ?? { left: [], right: [] };
                      return {
                        ...u,
                        [activeEntry.id]: { ...cur, right: [...cur.right.slice(-20), prev] },
                      };
                    });
                    updateActive({ rightStrokes: next });
                  }}
                />
                <div className="space-y-4">
                  <div className={`text-sm text-[var(--ink-primary)] ${fontClass(activeEntry.fontStyle)}`}>
                    {editMode ? (
                      <textarea
                        rows={8}
                        value={activeEntry.rightContent}
                        onChange={(e) => updateActive({ rightContent: e.target.value })}
                        placeholder={
                          isId
                            ? 'Lanjutkan refleksimu di halaman kanan...'
                            : 'Continue your reflection on the right page...'
                        }
                        className="w-full resize-none rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)]/80 p-3 text-sm leading-relaxed text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                      />
                    ) : activeEntry.rightContent.trim() ? (
                      renderHighlightedParagraphs(activeEntry.rightContent, activeEntry.highlights)
                    ) : null}
                  </div>

                </div>

                <div className="mt-4 text-right text-[10px] font-semibold text-[var(--ink-muted)]">
                  {safeIdx * 2 + 2}
                </div>
              </div>

              {/* Draggable Polaroid Photo (free placement across both pages) */}
              {activeEntry.photoDataUrl && (() => {
                const pos = getPhotoPos();
                const curX = dragPreview?.target === 'photo' ? dragPreview.x : pos.x;
                const curY = dragPreview?.target === 'photo' ? dragPreview.y : pos.y;
                const isSel = selectedTarget === 'photo' && !drawOpen;
                return (
                  <div
                    onPointerDown={(e) => handleItemPointerDown(e, 'photo', pos.x, pos.y)}
                    onPointerMove={handleItemPointerMove}
                    onPointerUp={handleItemPointerUp}
                    onPointerCancel={handleItemPointerUp}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!drawOpen) setSelectedTarget('photo');
                    }}
                    style={{
                      left: `${curX}%`,
                      top: `${curY}%`,
                      transform: `translate(-50%, -50%) rotate(${pos.rotation ?? -2}deg) scale(${pos.scale ?? 1})`,
                      touchAction: drawOpen ? 'auto' : 'none',
                    }}
                    className={`absolute w-40 select-none rounded-sm border bg-white p-2 pb-2.5 shadow-md transition-shadow sm:w-44 ${
                      drawOpen
                        ? 'pointer-events-none z-10'
                        : 'z-20 cursor-grab active:cursor-grabbing'
                    } ${
                      isSel
                        ? 'border-dashed border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/40'
                        : 'border-[var(--border-paper)]'
                    }`}
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-[var(--bg-paper)]">
                      <img
                        src={activeEntry.photoDataUrl}
                        alt={activeEntry.photoCaption || 'Journal memory'}
                        draggable={false}
                        className="pointer-events-none h-full w-full object-cover"
                      />
                      <span
                        className="pointer-events-none absolute top-1 left-1 inline-flex items-center gap-0.5 rounded-full bg-black/45 px-1.5 py-0.5 text-[9px] font-bold text-white"
                        title={isId ? 'Geser foto' : 'Drag photo'}
                      >
                        <Move className="h-2.5 w-2.5" />
                      </span>
                    </div>
                    {editMode ? (
                      <input
                        type="text"
                        value={activeEntry.photoCaption ?? ''}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => updateActive({ photoCaption: e.target.value })}
                        placeholder={isId ? 'Keterangan foto...' : 'Photo caption...'}
                        className="font-hand mt-1.5 w-full bg-transparent text-center text-sm text-[#4A3B35] outline-none"
                      />
                    ) : (
                      activeEntry.photoCaption && (
                        <div className="font-hand mt-1.5 text-center text-sm text-[#4A3B35]">
                          {activeEntry.photoCaption}
                        </div>
                      )
                    )}

                    {isSel && (
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute -top-9 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1 shadow-md"
                      >
                        <button
                          type="button"
                          onClick={() => updatePhotoPos({ rotation: (pos.rotation ?? -2) - 8 })}
                          title={isId ? 'Putar kiri' : 'Rotate left'}
                          className="rounded-full p-1 text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePhotoPos({ rotation: (pos.rotation ?? -2) + 8 })}
                          title={isId ? 'Putar kanan' : 'Rotate right'}
                          className="rounded-full p-1 text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                        >
                          <RotateCw className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePhotoPos({ scale: Math.max(0.65, Number(((pos.scale ?? 1) - 0.12).toFixed(2))) })}
                          title={isId ? 'Perkecil' : 'Smaller'}
                          className="rounded-full p-1 text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                        >
                          <ZoomOut className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePhotoPos({ scale: Math.min(1.5, Number(((pos.scale ?? 1) + 0.12).toFixed(2))) })}
                          title={isId ? 'Perbesar' : 'Larger'}
                          className="rounded-full p-1 text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                        >
                          <ZoomIn className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateActive({ photoDataUrl: undefined, photoCaption: '', photoPosition: undefined });
                            setSelectedTarget(null);
                          }}
                          title={isId ? 'Hapus foto' : 'Delete photo'}
                          className="rounded-full p-1 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Draggable Stamps & Stickers */}
              {(activeEntry.decorItems ?? []).map((item) => {
                const curX = dragPreview?.target === item.id ? dragPreview.x : item.x;
                const curY = dragPreview?.target === item.id ? dragPreview.y : item.y;
                const isSel = selectedTarget === item.id && !drawOpen;
                const stampDef = item.kind === 'stamp' ? BOOK_STAMPS.find((s) => s.id === item.itemId) : null;
                const stickerDef = item.kind === 'sticker' ? BUILTIN_STICKERS.find((s) => s.id === item.itemId) : null;
                if (!stampDef && !stickerDef) return null;

                return (
                  <div
                    key={item.id}
                    onPointerDown={(e) => handleItemPointerDown(e, item.id, item.x, item.y)}
                    onPointerMove={handleItemPointerMove}
                    onPointerUp={handleItemPointerUp}
                    onPointerCancel={handleItemPointerUp}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!drawOpen) setSelectedTarget(item.id);
                    }}
                    style={{
                      left: `${curX}%`,
                      top: `${curY}%`,
                      transform: `translate(-50%, -50%) rotate(${item.rotation ?? 0}deg) scale(${item.scale ?? 1})`,
                      touchAction: drawOpen ? 'auto' : 'none',
                      color: item.tint ?? '#5C4033',
                    }}
                    className={`absolute select-none bg-transparent ${
                      drawOpen ? 'pointer-events-none z-10' : 'z-20 cursor-grab active:cursor-grabbing'
                    } ${isSel ? 'rounded-xl ring-2 ring-dashed ring-[var(--accent-primary)]/70' : ''}`}
                  >
                    <div
                      className={`pointer-events-none ${item.kind === 'stamp' ? 'h-20 w-20 opacity-85' : 'h-20 w-20'}`}
                      dangerouslySetInnerHTML={{ __html: stampDef ? stampDef.svg : stickerDef!.svg }}
                    />
                    {isSel && (
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute -top-9 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1 shadow-md"
                      >
                        <button
                          type="button"
                          onClick={() => updateDecorItem(item.id, { rotation: (item.rotation ?? 0) - 15 })}
                          title={isId ? 'Putar kiri' : 'Rotate left'}
                          className="rounded-full p-1 text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateDecorItem(item.id, { rotation: (item.rotation ?? 0) + 15 })}
                          title={isId ? 'Putar kanan' : 'Rotate right'}
                          className="rounded-full p-1 text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                        >
                          <RotateCw className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDecorItem(item.id, { scale: Math.max(0.6, Number(((item.scale ?? 1) - 0.15).toFixed(2))) })
                          }
                          title={isId ? 'Perkecil' : 'Smaller'}
                          className="rounded-full p-1 text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                        >
                          <ZoomOut className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDecorItem(item.id, { scale: Math.min(1.8, Number(((item.scale ?? 1) + 0.15).toFixed(2))) })
                          }
                          title={isId ? 'Perbesar' : 'Larger'}
                          className="rounded-full p-1 text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                        >
                          <ZoomIn className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateDecorItem(item)}
                          title={isId ? 'Duplikat' : 'Duplicate'}
                          className="rounded-full p-1 text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDecorItem(item.id)}
                          title={isId ? 'Hapus' : 'Delete'}
                          className="rounded-full p-1 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Highlight Drawer */}
          {highlightOpen && (
            <div className="paper-card mx-auto max-w-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>{isId ? 'Stabilo Kalimat Penting' : 'Highlight What Matters'}</span>
                </div>
                <button type="button" onClick={() => setHighlightOpen(false)} className="text-[var(--ink-muted)]">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleAddHighlight} className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={hlText}
                  onChange={(e) => setHlText(e.target.value)}
                  placeholder={
                    isId
                      ? 'Ketik kata/kalimat dari halaman yang ingin distabilo...'
                      : 'Type a phrase from your page to highlight...'
                  }
                  className="flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)]"
                />
                <div className="flex items-center gap-1.5">
                  {HIGHLIGHT_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setHlColor(c.id)}
                      aria-label={c.id}
                      className={`h-6 w-6 rounded-full border ${
                        hlColor === c.id ? 'ring-2 ring-[var(--accent-primary)]' : 'border-[var(--border-paper)]'
                      }`}
                      style={{ backgroundColor: c.swatch }}
                    />
                  ))}
                  <button
                    type="submit"
                    disabled={!hlText.trim()}
                    className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50"
                  >
                    {isId ? 'Stabilo' : 'Highlight'}
                  </button>
                </div>
              </form>
              {activeEntry.highlights.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeEntry.highlights.map((hl) => (
                    <span
                      key={hl.id}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold book-highlight-${hl.color}`}
                    >
                      <span className="max-w-[200px] truncate">{hl.text}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateActive({
                            highlights: activeEntry.highlights.filter((x) => x.id !== hl.id),
                          })
                        }
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Paper & Font Drawer */}
          {styleOpen && (
            <div className="paper-card mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <div className="mb-1 text-[11px] font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Jenis Kertas' : 'Paper Style'}
                </div>
                <div className="flex gap-1.5">
                  {(['grid', 'lined', 'blank'] as BookPaperStyle[]).map((ps) => (
                    <button
                      key={ps}
                      type="button"
                      onClick={() => updateActive({ paperStyle: ps })}
                      className={`rounded-lg border px-3 py-1 text-xs font-bold capitalize ${
                        activeEntry.paperStyle === ps
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                          : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)]'
                      }`}
                    >
                      {ps}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1 text-[11px] font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Gaya Huruf' : 'Font Style'}
                </div>
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: 'typewriter', label: 'Typewriter' },
                      { id: 'handwritten', label: 'Handwritten' },
                      { id: 'clean', label: 'Clean' },
                    ] as { id: BookFontStyle; label: string }[]
                  ).map((fs) => (
                    <button
                      key={fs.id}
                      type="button"
                      onClick={() => updateActive({ fontStyle: fs.id })}
                      className={`rounded-lg border px-3 py-1 text-xs font-bold ${
                        activeEntry.fontStyle === fs.id
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                          : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)]'
                      }`}
                    >
                      {fs.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Stylus / Coret Drawer */}
          {drawOpen && (
            <div className="paper-card mx-auto max-w-2xl space-y-3 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'pen' as BookDrawTool, label: isId ? 'Pena' : 'Pen' },
                      { id: 'marker' as BookDrawTool, label: isId ? 'Stabilo' : 'Marker' },
                      { id: 'eraser' as BookDrawTool, label: isId ? 'Penghapus' : 'Eraser' },
                    ] as const
                  ).map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setDrawTool(tool.id)}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        drawTool === tool.id
                          ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                          : 'bg-[var(--bg-soft)] text-[var(--ink-primary)] hover:opacity-90'
                      }`}
                    >
                      {tool.id === 'eraser' ? <Eraser className="h-3.5 w-3.5" /> : <PenTool className="h-3.5 w-3.5" />}
                      <span>{tool.label}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setStylusOnly((s) => !s)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    stylusOnly
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-paper)] text-[var(--ink-secondary)]'
                  }`}
                >
                  <span>{isId ? 'Hanya Stylus' : 'Stylus Only'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {['#3D2E2E', '#8C2D4A', '#2B4C7E', '#D97736', '#E5B84B', '#5A7D65'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={c}
                      onClick={() => setDrawColor(c)}
                      className={`h-7 w-7 rounded-full border-2 transition ${
                        drawColor === c ? 'scale-110 border-[var(--accent-primary)] shadow-sm' : 'border-white/80'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <label
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-[var(--border-paper)]"
                    title={isId ? 'Warna kustom' : 'Custom color'}
                  >
                    <input
                      type="color"
                      value={drawColor}
                      onChange={(e) => setDrawColor(e.target.value)}
                      className="h-9 w-9 cursor-pointer border-0 bg-transparent p-0"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-1.5">
                  {[
                    { val: 2, label: isId ? 'Tipis' : 'Thin' },
                    { val: 4, label: isId ? 'Sedang' : 'Med' },
                    { val: 8, label: isId ? 'Tebal' : 'Thick' },
                  ].map((w) => (
                    <button
                      key={w.val}
                      type="button"
                      onClick={() => setDrawWidth(w.val)}
                      className={`min-h-[32px] rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        drawWidth === w.val
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-[var(--bg-soft)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-paper)] pt-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={(activeEntry.leftStrokes?.length ?? 0) === 0 && (strokeUndo[activeEntry.id]?.left.length ?? 0) === 0}
                    onClick={() => {
                      const stack = strokeUndo[activeEntry.id]?.left ?? [];
                      if (stack.length > 0) {
                        const prev = stack[stack.length - 1];
                        setStrokeUndo((u) => {
                          const cur = u[activeEntry.id] ?? { left: [], right: [] };
                          return { ...u, [activeEntry.id]: { ...cur, left: cur.left.slice(0, -1) } };
                        });
                        updateActive({ leftStrokes: prev });
                      } else {
                        updateActive({ leftStrokes: (activeEntry.leftStrokes ?? []).slice(0, -1) });
                      }
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--bg-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)] disabled:opacity-40"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    <span>{isId ? 'Undo Kiri' : 'Undo Left'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={(activeEntry.rightStrokes?.length ?? 0) === 0 && (strokeUndo[activeEntry.id]?.right.length ?? 0) === 0}
                    onClick={() => {
                      const stack = strokeUndo[activeEntry.id]?.right ?? [];
                      if (stack.length > 0) {
                        const prev = stack[stack.length - 1];
                        setStrokeUndo((u) => {
                          const cur = u[activeEntry.id] ?? { left: [], right: [] };
                          return { ...u, [activeEntry.id]: { ...cur, right: cur.right.slice(0, -1) } };
                        });
                        updateActive({ rightStrokes: prev });
                      } else {
                        updateActive({ rightStrokes: (activeEntry.rightStrokes ?? []).slice(0, -1) });
                      }
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--bg-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)] disabled:opacity-40"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    <span>{isId ? 'Undo Kanan' : 'Undo Right'}</span>
                  </button>
                </div>
                <button
                  type="button"
                  disabled={(activeEntry.leftStrokes?.length ?? 0) === 0 && (activeEntry.rightStrokes?.length ?? 0) === 0}
                  onClick={() => updateActive({ leftStrokes: [], rightStrokes: [] })}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 disabled:opacity-40"
                >
                  <span>{isId ? 'Bersihkan Coretan' : 'Clear Strokes'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Stamp & Stiker Drawer */}
          {decorOpen && (
            <div className="paper-card mx-auto max-w-2xl space-y-3 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDecorTab('stamp')}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      decorTab === 'stamp'
                        ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                        : 'bg-[var(--bg-soft)] text-[var(--ink-primary)]'
                    }`}
                  >
                    <Stamp className="h-3.5 w-3.5" />
                    <span>{isId ? 'Stamp (Cap)' : 'Stamps'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDecorTab('sticker')}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      decorTab === 'sticker'
                        ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                        : 'bg-[var(--bg-soft)] text-[var(--ink-primary)]'
                    }`}
                  >
                    <Sticker className="h-3.5 w-3.5" />
                    <span>{isId ? 'Stiker' : 'Stickers'}</span>
                  </button>
                </div>

                <span className="text-[11px] text-[var(--ink-secondary)]">
                  {isId ? 'Ketuk untuk tempel, lalu geser di buku' : 'Tap to place, then drag on page'}
                </span>
              </div>

              {decorTab === 'stamp' ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold text-[var(--ink-secondary)]">
                      {isId ? 'Warna Tinta:' : 'Ink Color:'}
                    </span>
                    {STAMP_INK_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setStampColor(c.hex)}
                        title={isId ? c.labelId : c.labelEn}
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          stampColor === c.hex ? 'scale-110 border-[var(--accent-primary)] shadow-sm' : 'border-white/80'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>

                  <div className="grid grid-cols-5 gap-2 sm:grid-cols-5">
                    {BOOK_STAMPS.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => addDecorItem('stamp', st.id, stampColor)}
                        className="flex flex-col items-center gap-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)]/70 p-2 transition hover:border-[var(--accent-primary)] hover:bg-[var(--bg-soft)]"
                      >
                        <div
                          className="h-11 w-11"
                          style={{ color: stampColor }}
                          dangerouslySetInnerHTML={{ __html: st.svg }}
                        />
                        <span className="truncate text-[10px] font-semibold text-[var(--ink-secondary)]">
                          {isId ? st.labelId : st.labelEn}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {['All', 'Cute', 'Cozy', 'Floral', 'Food & Drinks', 'Kawaii', 'Washi Tape'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setStickerCat(cat)}
                        className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                          stickerCat === cat
                            ? 'bg-[var(--accent-primary)] text-white'
                            : 'bg-[var(--bg-soft)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        {cat === 'All' ? (isId ? 'Semua' : 'All') : cat}
                      </button>
                    ))}
                  </div>

                  <div className="grid max-h-48 grid-cols-4 gap-2 overflow-y-auto pr-1 sm:grid-cols-6">
                    {BUILTIN_STICKERS.filter((s) => stickerCat === 'All' || s.category === stickerCat).map((stk) => (
                      <button
                        key={stk.id}
                        type="button"
                        onClick={() => addDecorItem('sticker', stk.id)}
                        title={stk.name}
                        className="flex flex-col items-center gap-1 rounded-xl border border-transparent bg-[var(--bg-paper)]/50 p-1.5 transition hover:border-[var(--accent-primary)] hover:bg-[var(--bg-soft)]"
                      >
                        <div className="h-12 w-12" dangerouslySetInnerHTML={{ __html: stk.svg }} />
                        <span className="w-full truncate text-center text-[10px] text-[var(--ink-secondary)]">
                          {stk.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bottom Book Toolbar */}
          <div className="paper-card mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-2 px-3 py-2.5">
            <button
              type="button"
              onClick={createNewEntry}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
            >
              <Plus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{isId ? 'Entri Baru' : 'New entry'}</span>
            </button>

            <button
              type="button"
              onClick={() => setEditMode((m) => !m)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                editMode
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
              }`}
            >
              {editMode ? <Eye className="h-3.5 w-3.5" /> : <Edit3 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />}
              <span>{editMode ? (isId ? 'Mode Baca' : 'Preview') : isId ? 'Tulis' : 'Write'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setHighlightOpen((o) => !o);
                setStyleOpen(false);
                setDrawOpen(false);
                setDecorOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                highlightOpen ? 'bg-[var(--bg-soft)] text-[var(--accent-primary)]' : 'text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
              }`}
            >
              <Highlighter className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>Highlight</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDrawOpen((o) => !o);
                setHighlightOpen(false);
                setStyleOpen(false);
                setDecorOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                drawOpen ? 'bg-[var(--bg-soft)] text-[var(--accent-primary)]' : 'text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
              }`}
            >
              <PenTool className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{isId ? 'Stylus / Coret' : 'Stylus / Draw'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDecorOpen((o) => !o);
                setHighlightOpen(false);
                setStyleOpen(false);
                setDrawOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                decorOpen ? 'bg-[var(--bg-soft)] text-[var(--accent-primary)]' : 'text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
              }`}
            >
              <Stamp className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{isId ? 'Stamp & Stiker' : 'Stamp & Sticker'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setStyleOpen((o) => !o);
                setHighlightOpen(false);
                setDrawOpen(false);
                setDecorOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                styleOpen ? 'bg-[var(--bg-soft)] text-[var(--accent-primary)]' : 'text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{isId ? 'Kertas & Font' : 'Paper & Font'}</span>
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]">
              <ImagePlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{isId ? 'Foto' : 'Photo'}</span>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => void handlePhotoUpload(e)}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={deleteActive}
              aria-label="Delete entry"
              className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{isId ? 'Hapus' : 'Delete'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
