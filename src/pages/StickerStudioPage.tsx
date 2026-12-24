import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Eraser,
  Heart,
  ImagePlus,
  Lasso,
  Search,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCreative } from '../context/CreativeContext';
import { BUILTIN_STICKERS, STICKER_CATEGORIES } from '../data/builtinStickers';
import { compressImageToDataUrl, svgToDataUrl } from '../services/creativeStorage';
import type { StickerCategory } from '../types/creative';
import { StationeryCard } from '../components/ui/StationeryCard';

const CANVAS_SIZE = 280;

export const StickerStudioPage: React.FC = () => {
  const { activeSection, setActiveSection } = useApp();
  const {
    creative,
    addCustomSticker,
    deleteCustomSticker,
    toggleFavoriteSticker,
    placeBuiltinStickerOnPage,
    placeCustomStickerOnPage,
    setCreativeCanvasOpen,
  } = useCreative();

  const [studioTab, setStudioTab] = useState<'maker' | 'library'>('maker');

  // Maker state
  const [sourceImgUrl, setSourceImgUrl] = useState<string | null>(null);
  const [stickerName, setStickerName] = useState('');
  const [stickerCat, setStickerCat] = useState<StickerCategory>('Cute');
  const [outlineColor, setOutlineColor] = useState('#FFFFFF');
  const [outlineWidth, setOutlineWidth] = useState(5);
  const [shadow, setShadow] = useState(true);
  const [tool, setTool] = useState<'none' | 'eraser' | 'lasso'>('none');
  const [brushSize, setBrushSize] = useState(16);
  const [notice, setNotice] = useState<string | null>(null);
  const [lassoPoints, setLassoPoints] = useState<{ x: number; y: number }[]>([]);

  // Library filter state
  const [libSearch, setLibSearch] = useState('');
  const [libCategory, setLibCategory] = useState<'All' | StickerCategory>('All');

  const workCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  // Load photo if sent from Photo Journal
  useEffect(() => {
    const pendingId = sessionStorage.getItem('mld_sticker_source_photo');
    if (pendingId) {
      sessionStorage.removeItem('mld_sticker_source_photo');
      const photo = creative.photos.find((p) => p.id === pendingId);
      if (photo) {
        setSourceImgUrl(photo.dataUrl);
        setStickerName(photo.caption || photo.name);
        setStudioTab('maker');
      }
    }
  }, [creative.photos]);

  const renderPreview = () => {
    const work = workCanvasRef.current;
    const prev = previewCanvasRef.current;
    if (!work || !prev) return;
    const pctx = prev.getContext('2d');
    if (!pctx) return;

    pctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    pctx.save();
    if (shadow) {
      pctx.shadowColor = 'rgba(74, 60, 57, 0.25)';
      pctx.shadowBlur = 8;
      pctx.shadowOffsetY = 4;
    }

    if (outlineWidth > 0) {
      // Draw radial outline stamps for crisp sticker border
      const temp = document.createElement('canvas');
      temp.width = CANVAS_SIZE;
      temp.height = CANVAS_SIZE;
      const tctx = temp.getContext('2d');
      if (tctx) {
        tctx.drawImage(work, 0, 0);
        tctx.globalCompositeOperation = 'source-in';
        tctx.fillStyle = outlineColor;
        tctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

        const steps = 12;
        for (let i = 0; i < steps; i++) {
          const angle = (i / steps) * Math.PI * 2;
          const ox = Math.cos(angle) * outlineWidth;
          const oy = Math.sin(angle) * outlineWidth;
          pctx.drawImage(temp, ox, oy);
        }
      }
    }

    pctx.shadowColor = 'transparent';
    pctx.drawImage(work, 0, 0);
    pctx.restore();
  };

  // Draw source image onto work canvas when loaded
  useEffect(() => {
    if (!sourceImgUrl || !workCanvasRef.current) return;
    const canvas = workCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      const pad = 22;
      const avail = CANVAS_SIZE - pad * 2;
      const ratio = Math.min(avail / img.width, avail / img.height);
      const w = img.width * ratio;
      const h = img.height * ratio;
      const x = (CANVAS_SIZE - w) / 2;
      const y = (CANVAS_SIZE - h) / 2;
      ctx.drawImage(img, x, y, w, h);
      renderPreview();
    };
    img.src = sourceImgUrl;
  }, [sourceImgUrl]);

  useEffect(() => {
    if (sourceImgUrl) renderPreview();
  }, [outlineColor, outlineWidth, shadow]);

  const handleImagePick = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const url = await compressImageToDataUrl(file, 600, 0.9, true);
    setSourceImgUrl(url);
    if (!stickerName) setStickerName(file.name.replace(/\.[^.]+$/, ''));
  };

  // Simple smart background removal (samples top-left / border color)
  const handleAutoRemoveBg = () => {
    const canvas = workCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgData = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    const data = imgData.data;

    // Sample pixel at (4, 4) or first non-transparent pixel near edge
    let sr = data[0],
      sg = data[1],
      sb = data[2];
    for (let i = 0; i < CANVAS_SIZE * 4; i += 4) {
      if (data[i + 3] > 200) {
        sr = data[i];
        sg = data[i + 1];
        sb = data[i + 2];
        break;
      }
    }

    const threshold = 48;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      const dist = Math.hypot(data[i] - sr, data[i + 1] - sg, data[i + 2] - sb);
      if (dist < threshold) {
        data[i + 3] = 0;
      }
    }
    ctx.putImageData(imgData, 0, 0);
    renderPreview();
    showToast('Background removed! Use Eraser or Lasso for fine-tuning.');
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const onCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === 'none' || !sourceImgUrl) return;
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e);
    if (tool === 'eraser') {
      const ctx = workCanvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        renderPreview();
      }
    } else if (tool === 'lasso') {
      setLassoPoints([pt]);
    }
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || tool === 'none') return;
    const pt = getCanvasPoint(e);
    if (tool === 'eraser') {
      const ctx = workCanvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        renderPreview();
      }
    } else if (tool === 'lasso') {
      setLassoPoints((prev) => [...prev, pt]);
    }
  };

  const onCanvasPointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    if (tool === 'lasso' && lassoPoints.length > 4 && workCanvasRef.current) {
      const ctx = workCanvasRef.current.getContext('2d');
      if (ctx) {
        const snapshot = document.createElement('canvas');
        snapshot.width = CANVAS_SIZE;
        snapshot.height = CANVAS_SIZE;
        snapshot.getContext('2d')?.drawImage(workCanvasRef.current, 0, 0);

        ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        ctx.save();
        ctx.beginPath();
        lassoPoints.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(snapshot, 0, 0);
        ctx.restore();
        renderPreview();
        showToast('Freehand cutout applied!');
      }
      setLassoPoints([]);
    }
  };

  const handleSaveCustomSticker = () => {
    if (!previewCanvasRef.current || !sourceImgUrl) return;
    const dataUrl = previewCanvasRef.current.toDataURL('image/png');
    addCustomSticker({
      name: stickerName.trim() || 'My Sticker',
      category: stickerCat,
      dataUrl,
      outlineColor,
      outlineWidth,
      shadow,
      favorite: false,
    });
    showToast('Saved to My Custom Stickers & My Collection!');
  };

  const filteredBuiltin = useMemo(() => {
    const q = libSearch.trim().toLowerCase();
    return BUILTIN_STICKERS.filter((s) => {
      if (libCategory !== 'All' && s.category !== libCategory) return false;
      if (q) {
        return (
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.tags.some((t) => t.includes(q))
        );
      }
      return true;
    });
  }, [libSearch, libCategory]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-[var(--accent-primary)] shrink-0" />
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              Sticker Studio & Library
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              Turn photos into custom cutout stickers or browse 27 built-in categories
            </p>
          </div>
        </div>

        <div className="inline-flex self-start rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-1 sm:self-center">
          <button
            type="button"
            onClick={() => setStudioTab('maker')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
              studioTab === 'maker'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            Custom Sticker Maker
          </button>
          <button
            type="button"
            onClick={() => setStudioTab('library')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
              studioTab === 'library'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            Built-in Library ({BUILTIN_STICKERS.length})
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          <Check className="h-4 w-4" />
          <span>{notice}</span>
        </div>
      )}

      {studioTab === 'maker' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Left: Source & Cutout Editor */}
          <StationeryCard washi>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                1. Choose Image & Cutout
              </h2>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <ImagePlus className="h-3.5 w-3.5" /> Gallery
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)]"
                >
                  <Camera className="h-3.5 w-3.5" /> Camera
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleImagePick(e.target.files)}
                  className="sr-only"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => void handleImagePick(e.target.files)}
                  className="sr-only"
                />
              </div>
            </div>

            {/* Pick from My Photos */}
            {creative.photos.length > 0 && (
              <div className="mb-3">
                <div className="mb-1 text-[11px] font-bold text-[var(--ink-secondary)]">
                  Or pick from My Photos:
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {creative.photos.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSourceImgUrl(p.dataUrl);
                        setStickerName(p.caption || p.name);
                      }}
                      className="shrink-0 rounded-xl border border-[var(--border-paper)] p-1 hover:border-[var(--accent-primary)]"
                    >
                      <img
                        src={p.dataUrl}
                        alt={p.name}
                        className="h-11 w-11 rounded-lg object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Cutout Tools */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!sourceImgUrl}
                onClick={handleAutoRemoveBg}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-soft)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] disabled:opacity-40"
              >
                <Wand2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Auto Remove BG
              </button>
              <button
                type="button"
                disabled={!sourceImgUrl}
                onClick={() => setTool((t) => (t === 'eraser' ? 'none' : 'eraser'))}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${
                  tool === 'eraser'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                    : 'border-[var(--border-paper)] bg-white'
                }`}
              >
                <Eraser className="h-3.5 w-3.5" /> Eraser
              </button>
              <button
                type="button"
                disabled={!sourceImgUrl}
                onClick={() => setTool((t) => (t === 'lasso' ? 'none' : 'lasso'))}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${
                  tool === 'lasso'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                    : 'border-[var(--border-paper)] bg-white'
                }`}
              >
                <Lasso className="h-3.5 w-3.5" /> Freehand Cutout
              </button>
              {tool === 'eraser' && (
                <input
                  type="range"
                  min={6}
                  max={36}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  aria-label="Eraser size"
                  className="w-20"
                />
              )}
            </div>

            {/* Interactive Cutout Canvas */}
            <div className="relative mx-auto flex h-[280px] w-[280px] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[var(--border-dashed)] bg-[linear-gradient(45deg,#f3ece6_25%,transparent_25%),linear-gradient(-45deg,#f3ece6_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#f3ece6_75%),linear-gradient(-45deg,transparent_75%,#f3ece6_75%)] bg-[length:16px_16px]">
              {!sourceImgUrl ? (
                <span className="px-4 text-center text-xs text-[var(--ink-muted)]">
                  Upload a photo, capture from camera, or pick from My Photos to begin
                </span>
              ) : (
                <>
                  <canvas
                    ref={workCanvasRef}
                    width={CANVAS_SIZE}
                    height={CANVAS_SIZE}
                    onPointerDown={onCanvasPointerDown}
                    onPointerMove={onCanvasPointerMove}
                    onPointerUp={onCanvasPointerUp}
                    style={{ touchAction: 'none' }}
                    className={`h-full w-full ${
                      tool !== 'none' ? 'cursor-crosshair' : 'cursor-default'
                    }`}
                  />
                  {lassoPoints.length > 1 && (
                    <svg
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
                    >
                      <path
                        d={
                          lassoPoints
                            .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`)
                            .join(' ') + ' Z'
                        }
                        fill="rgba(232,137,162,0.18)"
                        stroke="#E889A2"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                    </svg>
                  )}
                </>
              )}
            </div>
          </StationeryCard>

          {/* Right: Sticker Outline, Preview & Save */}
          <StationeryCard washi washiColor="var(--accent-butter)">
            <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
              2. Sticker Style, Preview & Save
            </h2>

            <div className="mx-auto mb-4 flex h-[220px] w-[220px] items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)]/50">
              {!sourceImgUrl ? (
                <span className="text-xs text-[var(--ink-muted)]">Live sticker preview</span>
              ) : (
                <canvas
                  ref={previewCanvasRef}
                  width={CANVAS_SIZE}
                  height={CANVAS_SIZE}
                  className="h-full w-full object-contain"
                />
              )}
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Sticker Name
                  </label>
                  <input
                    type="text"
                    value={stickerName}
                    onChange={(e) => setStickerName(e.target.value)}
                    placeholder="e.g., Cozy Latte"
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Category
                  </label>
                  <select
                    value={stickerCat}
                    onChange={(e) => setStickerCat(e.target.value as StickerCategory)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  >
                    {STICKER_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 items-center">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Outline Color
                  </label>
                  <input
                    type="color"
                    value={outlineColor}
                    onChange={(e) => setOutlineColor(e.target.value)}
                    className="h-8 w-full cursor-pointer rounded-lg border border-[var(--border-paper)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Thickness ({outlineWidth}px)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={14}
                    value={outlineWidth}
                    onChange={(e) => setOutlineWidth(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <label className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={shadow}
                    onChange={(e) => setShadow(e.target.checked)}
                  />
                  Shadow
                </label>
              </div>

              <button
                type="button"
                disabled={!sourceImgUrl}
                onClick={handleSaveCustomSticker}
                className="w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-40"
              >
                Save to My Custom Stickers
              </button>
            </div>
          </StationeryCard>
        </div>
      )}

      {/* My Custom Stickers Strip */}
      {creative.customStickers.length > 0 && (
        <StationeryCard>
          <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
            My Custom Stickers ({creative.customStickers.length})
          </h2>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-7">
            {creative.customStickers.map((st) => (
              <div
                key={st.id}
                className="flex flex-col items-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5"
              >
                <img src={st.dataUrl} alt={st.name} className="h-14 w-14 object-contain" />
                <span className="mt-1 w-full truncate text-center text-[11px] font-bold text-[var(--ink-primary)]">
                  {st.name}
                </span>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      placeCustomStickerOnPage('daily', st);
                      setCreativeCanvasOpen(true);
                      setActiveSection('daily');
                    }}
                    className="rounded-lg bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-primary)]"
                  >
                    Use
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteCustomSticker(st.id);
                      showToast('Sticker moved to Trash.');
                    }}
                    aria-label={`Delete ${st.name}`}
                    className="text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </StationeryCard>
      )}

      {/* Built-in Library Tab */}
      {studioTab === 'library' && (
        <StationeryCard>
          <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={libSearch}
                onChange={(e) => setLibSearch(e.target.value)}
                placeholder="Search built-in stickers..."
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] py-1.5 pr-3 pl-8 text-xs"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {(['All', ...STICKER_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setLibCategory(cat)}
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                    libCategory === cat
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-7">
            {filteredBuiltin.map((st) => {
              const isFav = creative.favoriteStickerIds.includes(st.id);
              return (
                <div
                  key={st.id}
                  className="flex flex-col items-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5"
                >
                  <img
                    src={svgToDataUrl(st.svg)}
                    alt={st.name}
                    className="h-14 w-14 object-contain"
                  />
                  <span className="mt-1 w-full truncate text-center text-[11px] font-bold text-[var(--ink-primary)]">
                    {st.name}
                  </span>
                  <span className="text-[9px] text-[var(--ink-muted)]">{st.category}</span>
                  <div className="mt-1.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleFavoriteSticker(st.id)}
                      aria-label="Favorite sticker"
                      className={isFav ? 'text-rose-500' : 'text-[var(--ink-muted)]'}
                    >
                      <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        placeBuiltinStickerOnPage(
                          activeSection === 'stickers' ? 'dashboard' : activeSection,
                          st,
                        );
                        setCreativeCanvasOpen(true);
                        setActiveSection('dashboard');
                      }}
                      className="rounded-lg bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-primary)]"
                    >
                      Place
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </StationeryCard>
      )}
    </div>
  );
};
