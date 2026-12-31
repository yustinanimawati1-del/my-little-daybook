import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eraser,
  Eye,
  Highlighter,
  ImagePlus,
  PenTool,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  BookFontStyle,
  BookHighlight,
  BookHighlightColor,
  BookJournalEntry,
  BookPaperStyle,
  StudentStroke,
} from '../types';
import { BookSketchCanvas, type BookDrawTool } from '../components/book/BookSketchCanvas';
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
      updateActive({ photoDataUrl: dataUrl });
    } finally {
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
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
            <div className="relative grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border-paper)] md:grid-cols-2">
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

                  {/* Polaroid Photo on Right Page */}
                  {activeEntry.photoDataUrl && (
                    <div className="mx-auto w-48 -rotate-1 rounded-sm border border-[var(--border-paper)] bg-white p-2 pb-3 shadow-sm">
                      <div className="relative aspect-square w-full overflow-hidden bg-[var(--bg-paper)]">
                        <img
                          src={activeEntry.photoDataUrl}
                          alt={activeEntry.photoCaption || 'Journal memory'}
                          className="h-full w-full object-cover"
                        />
                        {editMode && (
                          <button
                            type="button"
                            onClick={() => updateActive({ photoDataUrl: undefined, photoCaption: '' })}
                            aria-label="Remove photo"
                            className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      {editMode ? (
                        <input
                          type="text"
                          value={activeEntry.photoCaption ?? ''}
                          onChange={(e) => updateActive({ photoCaption: e.target.value })}
                          placeholder={isId ? 'Keterangan foto...' : 'Photo caption...'}
                          className="font-hand mt-1.5 w-full text-center text-sm text-[#4A3B35] outline-none"
                        />
                      ) : (
                        activeEntry.photoCaption && (
                          <div className="font-hand mt-1.5 text-center text-sm text-[#4A3B35]">
                            {activeEntry.photoCaption}
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-4 text-right text-[10px] font-semibold text-[var(--ink-muted)]">
                  {safeIdx * 2 + 2}
                </div>
              </div>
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
                setStyleOpen((o) => !o);
                setHighlightOpen(false);
                setDrawOpen(false);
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
