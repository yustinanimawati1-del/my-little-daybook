import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Eraser,
  FileText,
  Highlighter,
  Move,
  PenTool,
  Plus,
  Redo2,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  X,
} from 'lucide-react';
import type {
  StudentNote,
  StudentNotePage,
  StudentPaperStyle,
  StudentStroke,
  StudentStrokePoint,
  StudentWordBox,
} from '../../types';

type EditorTool = 'pen' | 'marker' | 'eraser' | 'words' | 'move';
type BrushSize = 'thin' | 'medium' | 'thick';

interface StudentNoteEditorProps {
  note: StudentNote;
  folderName: string;
  isId: boolean;
  darkMode: boolean;
  onBack: () => void;
  onUpdateNote: (updated: StudentNote) => void;
}

const INK_COLORS = [
  { id: 'ink-dark', hex: '#2B211E', label: 'Dark Brown / Black' },
  { id: 'ink-burgundy', hex: '#7B1E3A', label: 'Burgundy / Maroon' },
  { id: 'ink-navy', hex: '#1E3A6D', label: 'Navy Blue' },
  { id: 'ink-orange', hex: '#EA580C', label: 'Orange' },
  { id: 'ink-yellow', hex: '#EAB308', label: 'Yellow' },
  { id: 'ink-sage', hex: '#6B8E6E', label: 'Sage Green' },
];

const PAPER_COLORS = [
  { id: 'white', hex: '#FFFFFF', label: 'Putih Bersih', enLabel: 'Pure White' },
  { id: 'cream', hex: '#FFFDF4', label: 'Krem Hangat', enLabel: 'Warm Cream' },
  { id: 'pink', hex: '#FFF3F6', label: 'Pink Pastel', enLabel: 'Pastel Pink' },
  { id: 'matcha', hex: '#F2F8F3', label: 'Matcha Lembut', enLabel: 'Soft Matcha' },
  { id: 'sky', hex: '#F2F8FD', label: 'Biru Langit', enLabel: 'Sky Blue' },
  { id: 'lavender', hex: '#F6F2FC', label: 'Lavender Muda', enLabel: 'Soft Lavender' },
];

const PAPER_STYLES: { id: StudentPaperStyle; idLabel: string; enLabel: string }[] = [
  { id: 'blank', idLabel: 'Polos', enLabel: 'Blank' },
  { id: 'lined', idLabel: 'Bergaris', enLabel: 'Lined' },
  { id: 'grid', idLabel: 'Kotak-kotak', enLabel: 'Grid' },
  { id: 'dotted', idLabel: 'Titik-titik', enLabel: 'Dotted' },
  { id: 'cornell', idLabel: 'Cornell Notes', enLabel: 'Cornell Notes' },
];

const BRUSH_WIDTHS: Record<BrushSize, number> = {
  thin: 2.2,
  medium: 4.2,
  thick: 7.2,
};

function isDarkHex(hex: string) {
  return hex.toLowerCase() === '#252220';
}

function getPaperCssStyle(style: StudentPaperStyle, color: string): React.CSSProperties {
  const darkPaper = isDarkHex(color);
  const lineCol = darkPaper ? 'rgba(243, 236, 230, 0.14)' : 'rgba(130, 115, 105, 0.18)';
  const marginCol = darkPaper ? 'rgba(244, 182, 194, 0.35)' : 'rgba(232, 137, 162, 0.45)';
  const gridCol = darkPaper ? 'rgba(243, 236, 230, 0.10)' : 'rgba(130, 115, 105, 0.14)';
  const dotCol = darkPaper ? 'rgba(243, 236, 230, 0.25)' : 'rgba(130, 115, 105, 0.28)';

  if (style === 'lined') {
    return {
      backgroundColor: color,
      backgroundImage: `linear-gradient(to right, transparent 48px, ${marginCol} 48px, ${marginCol} 50px, transparent 50px), linear-gradient(to bottom, transparent 27px, ${lineCol} 28px)`,
      backgroundSize: '100% 100%, 100% 28px',
    };
  }
  if (style === 'grid') {
    return {
      backgroundColor: color,
      backgroundImage: `linear-gradient(to right, ${gridCol} 1px, transparent 1px), linear-gradient(to bottom, ${gridCol} 1px, transparent 1px)`,
      backgroundSize: '22px 22px',
    };
  }
  if (style === 'dotted') {
    return {
      backgroundColor: color,
      backgroundImage: `radial-gradient(${dotCol} 1.25px, transparent 1.25px)`,
      backgroundSize: '18px 18px',
    };
  }
  if (style === 'cornell') {
    return {
      backgroundColor: color,
      backgroundImage: `linear-gradient(to right, transparent 28%, ${marginCol} 28%, ${marginCol} calc(28% + 1.5px), transparent calc(28% + 1.5px)), linear-gradient(to bottom, transparent 27px, ${lineCol} 28px)`,
      backgroundSize: '100% 100%, 100% 28px',
    };
  }
  return { backgroundColor: color };
}

function drawStrokeSmooth(ctx: CanvasRenderingContext2D, stroke: StudentStroke) {
  if (stroke.points.length === 0) return;
  ctx.save();
  ctx.globalAlpha = stroke.alpha;
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const pts = stroke.points;
  if (pts.length === 1) {
    const r = Math.max(1, (stroke.width * (pts[0].pressure || 0.7)) / 2);
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const next = pts[i + 1];
    const pFactor = stroke.tool === 'pen' ? 0.55 + (curr.pressure || 0.5) * 0.85 : 1;
    ctx.lineWidth = Math.max(1.2, stroke.width * pFactor);
    ctx.beginPath();
    const midX = next ? (curr.x + next.x) / 2 : curr.x;
    const midY = next ? (curr.y + next.y) / 2 : curr.y;
    const startX = i === 1 ? prev.x : (pts[i - 2].x + prev.x) / 2;
    const startY = i === 1 ? prev.y : (pts[i - 2].y + prev.y) / 2;
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
    ctx.stroke();
  }
  ctx.restore();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const paragraphs = text.split('\n');
  let curY = y;
  paragraphs.forEach((para) => {
    const words = para.split(' ');
    let line = '';
    for (let n = 0; n < words.length; n++) {
      const testLine = line ? `${line} ${words[n]}` : words[n];
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line, x, curY);
        line = words[n];
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  });
}

export const StudentNoteEditor: React.FC<StudentNoteEditorProps> = ({
  note,
  folderName,
  isId,
  darkMode,
  onBack,
  onUpdateNote,
}) => {
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [tool, setTool] = useState<EditorTool>('pen');
  const [inkColor, setInkColor] = useState<string>(
    darkMode ? '#F3ECE6' : INK_COLORS[0].hex,
  );
  const [brushSize, setBrushSize] = useState<BrushSize>('medium');
  const [stylusOnly, setStylusOnly] = useState(false);
  const [paperMenuOpen, setPaperMenuOpen] = useState(false);
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(true);
  const [exportToast, setExportToast] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);

  // Per-page undo / redo stacks
  const [historyMap, setHistoryMap] = useState<
    Record<string, { undo: StudentStroke[][]; redo: StudentStroke[][] }>
  >({});

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paperWrapRef = useRef<HTMLDivElement | null>(null);
  const liveStrokeRef = useRef<StudentStroke | null>(null);
  const dragWordRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    pointerId: number;
  } | null>(null);

  const safeIdx = Math.min(activePageIdx, Math.max(0, note.pages.length - 1));
  const activePage: StudentNotePage = note.pages[safeIdx] ?? {
    id: 'snp-fallback',
    typedContent: '',
    paperStyle: 'lined',
    paperColor: '#FFFDF4',
    strokes: [],
    words: [],
  };

  const pageHistory = historyMap[activePage.id] ?? { undo: [], redo: [] };

  const flashSaved = () => {
    setSavedNotice(true);
  };

  const updateActivePage = useCallback(
    (updater: (p: StudentNotePage) => StudentNotePage) => {
      const nextPages = note.pages.map((p, idx) =>
        idx === safeIdx ? updater(p) : p,
      );
      onUpdateNote({
        ...note,
        pages: nextPages,
        updatedAt: new Date().toISOString(),
      });
      flashSaved();
    },
    [note, safeIdx, onUpdateNote],
  );

  const pushStrokeHistory = (prevStrokes: StudentStroke[]) => {
    setHistoryMap((prev) => {
      const cur = prev[activePage.id] ?? { undo: [], redo: [] };
      return {
        ...prev,
        [activePage.id]: {
          undo: [...cur.undo.slice(-24), prevStrokes],
          redo: [],
        },
      };
    });
  };

  // Render canvas whenever strokes or resize changes
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const layoutW = Math.max(300, canvas.clientWidth || 680);
    const layoutH = Math.max(460, canvas.clientHeight || 480);
    const targetW = Math.round(layoutW * dpr);
    const targetH = Math.round(layoutH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, layoutW, layoutH);

    activePage.strokes.forEach((s) => drawStrokeSmooth(ctx, s));
    if (liveStrokeRef.current) {
      drawStrokeSmooth(ctx, liveStrokeRef.current);
    }
  }, [activePage.strokes]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas, safeIdx]);

  useEffect(() => {
    const el = paperWrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => redrawCanvas());
    ro.observe(el);
    return () => ro.disconnect();
  }, [redrawCanvas]);

  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement>): StudentStrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / zoom) * 10) / 10,
      y: Math.round(((e.clientY - rect.top) / zoom) * 10) / 10,
      pressure: e.pressure && e.pressure > 0 ? e.pressure : 0.5,
    };
  };

  const eraseAtPoint = (pt: StudentStrokePoint) => {
    const threshold = 16;
    const hit = activePage.strokes.some((s) =>
      s.points.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) <= threshold + s.width / 2),
    );
    if (!hit) return;
    pushStrokeHistory(activePage.strokes);
    updateActivePage((p) => ({
      ...p,
      strokes: p.strokes.filter(
        (s) =>
          !s.points.some(
            (pt2) => Math.hypot(pt2.x - pt.x, pt2.y - pt.y) <= threshold + s.width / 2,
          ),
      ),
    }));
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stylusOnly && e.pointerType !== 'pen' && e.pointerType !== 'mouse') {
      return;
    }

    const pt = getLocalCoords(e);

    if (tool === 'words') {
      const newWord: StudentWordBox = {
        id: `sw-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        text: '',
        x: Math.max(8, Math.round(pt.x - 40)),
        y: Math.max(8, Math.round(pt.y - 14)),
        color: inkColor,
        fontSize: 'md',
        width: 220,
      };
      updateActivePage((p) => ({
        ...p,
        words: [...p.words, newWord],
      }));
      setSelectedWordId(newWord.id);
      setTool('move');
      return;
    }

    if (tool === 'move') {
      setSelectedWordId(null);
      return;
    }

    if (tool === 'eraser') {
      e.currentTarget.setPointerCapture(e.pointerId);
      eraseAtPoint(pt);
      return;
    }

    // Pen or Marker
    e.currentTarget.setPointerCapture(e.pointerId);
    const baseWidth = BRUSH_WIDTHS[brushSize];
    liveStrokeRef.current = {
      id: `str-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      tool: tool === 'marker' ? 'marker' : 'pen',
      color: inkColor,
      width: tool === 'marker' ? baseWidth * 3.2 : baseWidth,
      alpha: tool === 'marker' ? 0.35 : 1,
      points: [pt],
    };
    redrawCanvas();
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stylusOnly && e.pointerType !== 'pen' && e.pointerType !== 'mouse') {
      return;
    }
    const pt = getLocalCoords(e);

    if (tool === 'eraser' && e.buttons > 0) {
      eraseAtPoint(pt);
      return;
    }

    if (!liveStrokeRef.current) return;
    liveStrokeRef.current.points.push(pt);
    redrawCanvas();
  };

  const finishStroke = () => {
    const finished = liveStrokeRef.current;
    liveStrokeRef.current = null;
    if (!finished || finished.points.length === 0) return;
    pushStrokeHistory(activePage.strokes);
    updateActivePage((p) => ({
      ...p,
      strokes: [...p.strokes, finished],
    }));
  };

  const handleUndo = () => {
    if (pageHistory.undo.length === 0) return;
    const prevStrokes = pageHistory.undo[pageHistory.undo.length - 1];
    setHistoryMap((prev) => ({
      ...prev,
      [activePage.id]: {
        undo: pageHistory.undo.slice(0, -1),
        redo: [...pageHistory.redo, activePage.strokes],
      },
    }));
    updateActivePage((p) => ({ ...p, strokes: prevStrokes }));
  };

  const handleRedo = () => {
    if (pageHistory.redo.length === 0) return;
    const nextStrokes = pageHistory.redo[pageHistory.redo.length - 1];
    setHistoryMap((prev) => ({
      ...prev,
      [activePage.id]: {
        undo: [...pageHistory.undo, activePage.strokes],
        redo: pageHistory.redo.slice(0, -1),
      },
    }));
    updateActivePage((p) => ({ ...p, strokes: nextStrokes }));
  };

  const handleClearStrokes = () => {
    if (activePage.strokes.length === 0) return;
    pushStrokeHistory(activePage.strokes);
    updateActivePage((p) => ({ ...p, strokes: [] }));
  };

  const handleAddPage = () => {
    const newPage: StudentNotePage = {
      id: `snp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      typedContent: '',
      paperStyle: activePage.paperStyle,
      paperColor: activePage.paperColor,
      strokes: [],
      words: [],
    };
    onUpdateNote({
      ...note,
      pages: [...note.pages, newPage],
      updatedAt: new Date().toISOString(),
    });
    setActivePageIdx(note.pages.length);
  };

  const handleDeletePage = (idx: number) => {
    if (note.pages.length <= 1) return;
    const nextPages = note.pages.filter((_, i) => i !== idx);
    onUpdateNote({
      ...note,
      pages: nextPages,
      updatedAt: new Date().toISOString(),
    });
    setActivePageIdx((cur) => Math.max(0, Math.min(cur, nextPages.length - 1)));
  };

  const handleSelectColor = (hex: string) => {
    setInkColor(hex);
    if (selectedWordId) {
      updateActivePage((p) => ({
        ...p,
        words: p.words.map((w) => (w.id === selectedWordId ? { ...w, color: hex } : w)),
      }));
    }
  };

  // Word box pointer drag
  const handleWordPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    word: StudentWordBox,
  ) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, textarea, select')) return;
    if (tool !== 'move' && tool !== 'words') return;
    e.stopPropagation();
    setSelectedWordId(word.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragWordRef.current = {
      id: word.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: word.x,
      origY: word.y,
      pointerId: e.pointerId,
    };
  };

  const handleWordPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragWordRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = (e.clientX - drag.startX) / zoom;
    const dy = (e.clientY - drag.startY) / zoom;
    updateActivePage((p) => ({
      ...p,
      words: p.words.map((w) =>
        w.id === drag.id
          ? {
              ...w,
              x: Math.max(0, Math.round(drag.origX + dx)),
              y: Math.max(0, Math.round(drag.origY + dy)),
            }
          : w,
      ),
    }));
  };

  const handleWordPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragWordRef.current?.pointerId === e.pointerId) {
      dragWordRef.current = null;
    }
  };

  // Export 2x sharp PNG via offscreen canvas (no heavy library)
  const handleSavePicture = () => {
    const displayW = Math.max(680, canvasRef.current?.clientWidth || 720);
    const displayH = Math.max(540, (canvasRef.current?.clientHeight || 480) + 72);
    const scale = 2;

    const offscreen = document.createElement('canvas');
    offscreen.width = displayW * scale;
    offscreen.height = displayH * scale;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    ctx.scale(scale, scale);

    // 1. Paper background color & pattern
    const bg = activePage.paperColor || '#FFFDF4';
    const darkPaper = isDarkHex(bg);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, displayW, displayH);

    const lineCol = darkPaper ? 'rgba(243,236,230,0.14)' : 'rgba(130,115,105,0.18)';
    const marginCol = darkPaper ? 'rgba(244,182,194,0.38)' : 'rgba(232,137,162,0.45)';
    const dotCol = darkPaper ? 'rgba(243,236,230,0.25)' : 'rgba(130,115,105,0.28)';

    if (activePage.paperStyle === 'lined') {
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1;
      for (let y = 76; y < displayH; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(displayW, y);
        ctx.stroke();
      }
      ctx.strokeStyle = marginCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(48, 0);
      ctx.lineTo(48, displayH);
      ctx.stroke();
    } else if (activePage.paperStyle === 'grid') {
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1;
      for (let x = 22; x < displayW; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, displayH);
        ctx.stroke();
      }
      for (let y = 22; y < displayH; y += 22) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(displayW, y);
        ctx.stroke();
      }
    } else if (activePage.paperStyle === 'dotted') {
      ctx.fillStyle = dotCol;
      for (let x = 18; x < displayW; x += 18) {
        for (let y = 18; y < displayH; y += 18) {
          ctx.beginPath();
          ctx.arc(x, y, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (activePage.paperStyle === 'cornell') {
      const cueX = Math.round(displayW * 0.28);
      const sumY = displayH - 96;
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1;
      for (let y = 76; y < sumY; y += 28) {
        ctx.beginPath();
        ctx.moveTo(cueX, y);
        ctx.lineTo(displayW, y);
        ctx.stroke();
      }
      ctx.strokeStyle = marginCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cueX, 64);
      ctx.lineTo(cueX, sumY);
      ctx.moveTo(0, sumY);
      ctx.lineTo(displayW, sumY);
      ctx.stroke();
    }

    // 2. Title & folder badge at top
    ctx.fillStyle = darkPaper ? '#F3ECE6' : '#3F3538';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(note.title || 'Catatan Belajar', 24, 34);
    ctx.fillStyle = darkPaper ? '#B9ADA4' : '#78706C';
    ctx.font = '600 12px sans-serif';
    ctx.fillText(`${folderName} · Hal. ${safeIdx + 1}`, 24, 52);

    // 3. Strokes (shifted down by header offset 64px)
    ctx.save();
    ctx.translate(0, 64);
    activePage.strokes.forEach((s) => drawStrokeSmooth(ctx, s));
    ctx.restore();

    // 4. Words boxes & typed content
    if (activePage.typedContent.trim()) {
      ctx.fillStyle = darkPaper ? '#F3ECE6' : '#3F3538';
      ctx.font = '14px sans-serif';
      wrapCanvasText(ctx, activePage.typedContent, 24, 92, displayW - 48, 22);
    }

    activePage.words.forEach((w) => {
      if (!w.text.trim()) return;
      const px = w.fontSize === 'lg' ? 20 : w.fontSize === 'sm' ? 12 : 15;
      ctx.fillStyle = w.color || '#1F2937';
      ctx.font = `600 ${px}px sans-serif`;
      wrapCanvasText(ctx, w.text, w.x, w.y + 64 + px, w.width || 240, px + 6);
    });

    offscreen.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = `${folderName}-${note.title}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      a.href = url;
      a.download = `catatan-${slug || 'belajar'}-hal-${safeIdx + 1}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      offscreen.width = 0;
      offscreen.height = 0;
      setExportToast(isId ? 'Gambar catatan tersimpan!' : 'Note picture saved!');
      window.setTimeout(() => setExportToast(null), 2800);
    }, 'image/png');
  };

  const paperBgDark = isDarkHex(activePage.paperColor);

  return (
    <div className="space-y-4">
      {/* Top Editor Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)] p-3 shadow-xs">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isId ? 'Kembali' : 'Back'}</span>
          </button>

          <div className="min-w-0 flex-1">
            <input
              type="text"
              value={note.title}
              onChange={(e) =>
                onUpdateNote({
                  ...note,
                  title: e.target.value,
                  updatedAt: new Date().toISOString(),
                })
              }
              aria-label={isId ? 'Judul catatan' : 'Note title'}
              className="font-hand w-full truncate bg-transparent text-2xl font-bold text-[var(--ink-primary)] outline-none focus:underline"
            />
            <div className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)]">
              <span className="font-semibold text-[var(--accent-primary)]">{folderName}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <Check className="h-3 w-3" />
                {savedNotice ? (isId ? 'Tersimpan' : 'Saved') : '...'}
              </span>
            </div>
          </div>
        </div>

        {/* Undo / Redo / Kertas / Simpan Gambar */}
        <div className="relative flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={pageHistory.undo.length === 0}
            aria-label="Undo"
            title="Undo"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 text-xs font-bold text-[var(--ink-primary)] disabled:opacity-40"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={pageHistory.redo.length === 0}
            aria-label="Redo"
            title="Redo"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 text-xs font-bold text-[var(--ink-primary)] disabled:opacity-40"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setPaperMenuOpen((s) => !s)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
          >
            <FileText className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>{isId ? 'Kertas' : 'Paper'}</span>
          </button>

          <button
            type="button"
            onClick={handleSavePicture}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white shadow-2xs hover:opacity-95"
          >
            <Download className="h-4 w-4" />
            <span>{isId ? 'Simpan Gambar' : 'Save Picture'}</span>
          </button>

          {/* Paper Picker Popover */}
          {paperMenuOpen && (
            <div className="paper-card absolute top-12 right-0 z-50 w-72 p-3.5 shadow-lg">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--ink-primary)]">
                  {isId ? 'Pola & Warna Kertas' : 'Paper Style & Color'}
                </span>
                <button
                  type="button"
                  onClick={() => setPaperMenuOpen(false)}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-3 grid grid-cols-3 gap-1.5">
                {PAPER_STYLES.map((ps) => {
                  const active = activePage.paperStyle === ps.id;
                  return (
                    <button
                      key={ps.id}
                      type="button"
                      onClick={() => updateActivePage((p) => ({ ...p, paperStyle: ps.id }))}
                      className={`flex flex-col items-center gap-1 rounded-xl border p-1.5 text-[10px] font-bold transition ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)] text-[var(--ink-primary)]'
                          : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      <div
                        className="h-8 w-full rounded-md border border-[var(--border-paper)]"
                        style={getPaperCssStyle(ps.id, activePage.paperColor)}
                      />
                      <span>{isId ? ps.idLabel : ps.enLabel}</span>
                    </button>
                  );
                })}
              </div>

              <p className="mb-1.5 text-[11px] font-bold text-[var(--ink-secondary)]">
                {isId ? 'Warna Kertas' : 'Paper Color'}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {PAPER_COLORS.map((pc) => (
                  <button
                    key={pc.id}
                    type="button"
                    onClick={() => updateActivePage((p) => ({ ...p, paperColor: pc.hex }))}
                    title={isId ? pc.label : pc.enLabel}
                    aria-label={isId ? pc.label : pc.enLabel}
                    className={`h-7 w-7 rounded-full border transition ${
                      activePage.paperColor === pc.hex
                        ? 'scale-110 border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/30'
                        : 'border-[var(--border-paper)]'
                    }`}
                    style={{ backgroundColor: pc.hex }}
                  />
                ))}
                {darkMode && (
                  <button
                    type="button"
                    onClick={() =>
                      updateActivePage((p) => ({ ...p, paperColor: '#252220' }))
                    }
                    title={isId ? 'Kertas Gelap Lembut' : 'Soft Dark Paper'}
                    aria-label={isId ? 'Kertas Gelap Lembut' : 'Soft Dark Paper'}
                    className={`h-7 w-7 rounded-full border transition ${
                      activePage.paperColor === '#252220'
                        ? 'scale-110 border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/30'
                        : 'border-[var(--border-paper)]'
                    }`}
                    style={{ backgroundColor: '#252220' }}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {exportToast && (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-800 shadow-xs">
          <Check className="h-3.5 w-3.5" />
          <span>{exportToast}</span>
        </div>
      )}

      {/* Main Toolbar (5 Tools + Colors + Brush Width + Stylus Only + Clear) */}
      <div className="space-y-2.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)] p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'pen', label: 'Pen', icon: PenTool },
              { id: 'marker', label: 'Marker', icon: Highlighter },
              { id: 'eraser', label: 'Eraser', icon: Eraser },
              { id: 'words', label: 'Words', icon: Type },
              { id: 'move', label: 'Move', icon: Move },
            ] as { id: EditorTool; label: string; icon: React.ComponentType<{ className?: string }> }[]
          ).map((t) => {
            const Icon = t.icon;
            const active = tool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTool(t.id)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white shadow-2xs'
                    : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}

          <span className="mx-1 hidden h-6 w-px bg-[var(--border-paper)] sm:inline-block" />

          {/* Stylus-Only Palm Rejection Toggle */}
          <button
            type="button"
            onClick={() => setStylusOnly((s) => !s)}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
              stylusOnly
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{isId ? 'Hanya Stylus' : 'Stylus Only'}</span>
          </button>

          <button
            type="button"
            onClick={handleClearStrokes}
            disabled={activePage.strokes.length === 0}
            className="ml-auto inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 text-xs font-bold text-rose-600 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{isId ? 'Bersihkan' : 'Clear'}</span>
          </button>
        </div>

        {/* Ink Colors (8 Swatches + Custom Color) + 3 Thicknesses */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-paper)]/60 pt-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {INK_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectColor(c.hex)}
                title={c.label}
                aria-label={c.label}
                className={`h-7 w-7 rounded-full border transition ${
                  inkColor.toLowerCase() === c.hex.toLowerCase()
                    ? 'scale-110 border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/35'
                    : 'border-[var(--border-paper)]'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
            <label
              title={isId ? 'Pilih warna bebas' : 'Custom color'}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)]"
            >
              <input
                type="color"
                value={inkColor}
                onChange={(e) => handleSelectColor(e.target.value)}
                aria-label={isId ? 'Warna kustom' : 'Custom ink color'}
                className="h-9 w-9 cursor-pointer border-0 bg-transparent p-0"
              />
            </label>
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'thin', idLabel: 'Tipis', enLabel: 'Thin' },
                { id: 'medium', idLabel: 'Sedang', enLabel: 'Medium' },
                { id: 'thick', idLabel: 'Tebal', enLabel: 'Thick' },
              ] as { id: BrushSize; idLabel: string; enLabel: string }[]
            ).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBrushSize(b.id)}
                className={`min-h-[34px] rounded-lg px-2.5 text-[11px] font-bold transition ${
                  brushSize === b.id
                    ? 'bg-[var(--accent-secondary)] text-white'
                    : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                }`}
              >
                {isId ? b.idLabel : b.enLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Editor Grid: Paper Area + Page List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <div className="space-y-3 lg:col-span-3">
          {/* Lightweight Typed Notes */}
          <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)] p-3">
            <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
              {isId ? 'Ringkasan Ketikan Halaman Ini' : 'Typed Summary for This Page'}
            </label>
            <textarea
              rows={3}
              value={activePage.typedContent}
              onChange={(e) =>
                updateActivePage((p) => ({ ...p, typedContent: e.target.value }))
              }
              placeholder={
                isId
                  ? 'Ketik poin penting atau ringkasan materi di sini...'
                  : 'Type key points or summary notes here...'
              }
              className="w-full resize-y rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          {/* Interactive Canvas Paper + Bottom-Right Zoom Controls */}
          <div className="relative overflow-hidden rounded-2xl border border-[var(--border-paper)] shadow-[var(--shadow-paper)]">
            <div className="max-h-[560px] w-full overflow-auto">
              <div
                ref={paperWrapRef}
                className="relative min-h-[480px] w-full"
                style={{
                  ...getPaperCssStyle(activePage.paperStyle, activePage.paperColor),
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top left',
                  width: `${100 / zoom}%`,
                }}
              >
            {activePage.paperStyle === 'cornell' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 left-0 h-24 border-t border-[var(--border-dashed)]"
              >
                <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider opacity-45">
                  {isId ? 'Ringkasan' : 'Summary'}
                </span>
              </div>
            )}

            <canvas
              ref={canvasRef}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              style={{
                touchAction:
                  tool === 'pen' || tool === 'marker' || tool === 'eraser'
                    ? 'none'
                    : 'auto',
              }}
              className={`h-[480px] w-full ${
                tool === 'words'
                  ? 'cursor-text'
                  : tool === 'move'
                    ? 'cursor-default'
                    : 'cursor-crosshair'
              }`}
            />

            {/* Words Overlay */}
            {activePage.words.map((word) => {
              const isSel = selectedWordId === word.id;
              const sizeClass =
                word.fontSize === 'lg'
                  ? 'text-lg'
                  : word.fontSize === 'sm'
                    ? 'text-xs'
                    : 'text-sm';
              return (
                <div
                  key={word.id}
                  onPointerDown={(e) => handleWordPointerDown(e, word)}
                  onPointerMove={handleWordPointerMove}
                  onPointerUp={handleWordPointerUp}
                  onClick={() => setSelectedWordId(word.id)}
                  style={{
                    position: 'absolute',
                    left: `${word.x}px`,
                    top: `${word.y}px`,
                    width: `${word.width || 220}px`,
                    touchAction: tool === 'move' ? 'none' : 'auto',
                  }}
                  className={`rounded-lg p-1 transition ${
                    isSel
                      ? 'border border-dashed border-[var(--accent-primary)] bg-[var(--bg-card)]/80 shadow-xs'
                      : 'border border-transparent hover:border-[var(--border-paper)]'
                  }`}
                >
                  {isSel && (
                    <div className="mb-1 flex items-center justify-between gap-1 text-[10px]">
                      <div className="flex items-center gap-1">
                        {(['sm', 'md', 'lg'] as const).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              updateActivePage((p) => ({
                                ...p,
                                words: p.words.map((w) =>
                                  w.id === word.id ? { ...w, fontSize: sz } : w,
                                ),
                              }))
                            }
                            className={`rounded px-1.5 py-0.5 font-bold ${
                              word.fontSize === sz
                                ? 'bg-[var(--accent-primary)] text-white'
                                : 'bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                            }`}
                          >
                            {sz === 'sm' ? 'Kecil' : sz === 'lg' ? 'Besar' : 'Sedang'}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateActivePage((p) => ({
                            ...p,
                            words: p.words.filter((w) => w.id !== word.id),
                          }))
                        }
                        aria-label="Delete text box"
                        className="rounded p-0.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                  <textarea
                    rows={2}
                    value={word.text}
                    placeholder={isId ? 'Tulis teks...' : 'Type text...'}
                    onChange={(e) =>
                      updateActivePage((p) => ({
                        ...p,
                        words: p.words.map((w) =>
                          w.id === word.id ? { ...w, text: e.target.value } : w,
                        ),
                      }))
                    }
                    style={{
                      color: paperBgDark && word.color === '#1F2937' ? '#F3ECE6' : word.color,
                    }}
                    className={`w-full resize-x bg-transparent font-semibold leading-snug outline-none ${sizeClass}`}
                  />
                </div>
              );
            })}
              </div>
            </div>

            {/* Bottom-Right Zoom Controls (- 100% +) */}
            <div
              className="absolute right-3 bottom-3 z-30 inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)]/95 px-2 py-1 shadow-sm backdrop-blur-xs"
              aria-label={isId ? 'Kontrol zoom' : 'Zoom controls'}
            >
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.25) * 100) / 100))}
                disabled={zoom <= 0.75}
                aria-label={isId ? 'Perkecil' : 'Zoom out'}
                className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] disabled:opacity-40"
              >
                -
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                title={isId ? 'Reset zoom 100%' : 'Reset zoom 100%'}
                className="min-w-[44px] rounded-full px-1.5 py-0.5 text-center text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2, Math.round((z + 0.25) * 100) / 100))}
                disabled={zoom >= 2}
                aria-label={isId ? 'Perbesar' : 'Zoom in'}
                className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Page List Sidebar (right on desktop, bottom on mobile) */}
        <div className="space-y-2.5 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)] p-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
              {isId ? 'Daftar Halaman' : 'Pages'} ({note.pages.length})
            </h3>
            <button
              type="button"
              onClick={handleAddPage}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-2.5 py-1 text-[11px] font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isId ? 'Halaman Baru' : 'New Page'}</span>
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col">
            {note.pages.map((pg, idx) => {
              const active = idx === safeIdx;
              return (
                <div
                  key={pg.id}
                  className={`flex min-w-[110px] shrink-0 items-center justify-between gap-2 rounded-xl border p-2 transition lg:min-w-0 ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)]'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper)] hover:bg-[var(--bg-soft)]/50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActivePageIdx(idx)}
                    className="flex flex-1 items-center gap-2 text-left"
                  >
                    <div
                      className="h-9 w-7 shrink-0 rounded border border-[var(--border-paper)]"
                      style={getPaperCssStyle(pg.paperStyle, pg.paperColor)}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--ink-primary)]">
                        {isId ? `Hal. ${idx + 1}` : `Page ${idx + 1}`}
                      </p>
                      <p className="truncate text-[10px] text-[var(--ink-muted)]">
                        {pg.strokes.length} {isId ? 'goresan' : 'strokes'}
                      </p>
                    </div>
                  </button>
                  {note.pages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeletePage(idx)}
                      aria-label={isId ? 'Hapus halaman' : 'Delete page'}
                      className="rounded p-1 text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
