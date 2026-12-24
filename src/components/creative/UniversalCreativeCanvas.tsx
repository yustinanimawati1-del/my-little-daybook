import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clipboard,
  Copy,
  FlipHorizontal,
  FlipVertical,
  Image as ImageIcon,
  Lock,
  PenTool,
  Redo2,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Unlock,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useCreative } from '../../context/CreativeContext';
import type { CanvasElement, PhotoFrameStyle } from '../../types/creative';
import { PHOTO_FRAME_OPTIONS, PhotoFrameRenderer } from './PhotoFrameRenderer';

export const UniversalCreativeCanvas: React.FC = () => {
  const { activeSection } = useApp();
  const {
    creative,
    creativeCanvasOpen,
    setCreativeCanvasOpen,
    setStickerPickerOpen,
    placePhotoOnPage,
    addTextOnPage,
    addDrawingOnPage,
    updateCanvasElement,
    duplicateCanvasElement,
    deleteCanvasElement,
    bringForward,
    sendBackward,
    clipboardElement,
    copyElement,
    pasteElement,
    undoPage,
    redoPage,
    canUndo,
    canRedo,
  } = useCreative();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [penMode, setPenMode] = useState(false);
  const [penColor, setPenColor] = useState('#4A3C39');
  const [penWidth, setPenWidth] = useState(3);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);

  const activePointsRef = useRef<{ x: number; y: number }[] | null>(null);
  const livePathRef = useRef<SVGPathElement | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const dragRef = useRef<{
    id: string;
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const boardRef = useRef<HTMLDivElement | null>(null);

  const buildSmoothSvgPath = (pts: { x: number; y: number }[]): string => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M${pts[0].x} ${pts[0].y} L${pts[0].x + 0.1} ${pts[0].y}`;
    let d = `M${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const midX = +((pts[i].x + pts[i + 1].x) / 2).toFixed(1);
      const midY = +((pts[i].y + pts[i + 1].y) / 2).toFixed(1);
      d += ` Q${pts[i].x} ${pts[i].y} ${midX} ${midY}`;
    }
    const last = pts[pts.length - 1];
    d += ` L${last.x} ${last.y}`;
    return d;
  };

  const elements = [...(creative.canvasByPage[activeSection] ?? [])].sort(
    (a, b) => a.zIndex - b.zIndex,
  );
  const selectedEl = elements.find((e) => e.id === selectedId) ?? null;

  if (!creativeCanvasOpen) {
    if (elements.length === 0) return null;
    // Compact preview strip when collapsed if the page has placed creative elements
    return (
      <div className="paper-card mb-4 flex items-center justify-between gap-3 bg-[var(--bg-soft)]/55 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink-primary)]">
          <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
          <span>
            Page Decor ({elements.length} {elements.length === 1 ? 'item' : 'items'} placed)
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCreativeCanvasOpen(true)}
          className="rounded-xl bg-[var(--accent-primary)] px-3 py-1 text-xs font-bold text-white"
        >
          Open Creative Canvas
        </button>
      </div>
    );
  }

  const getBoardCoords = (clientX: number, clientY: number) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: +((clientX - rect.left) / zoom).toFixed(1),
      y: +((clientY - rect.top) / zoom).toFixed(1),
    };
  };

  const flushLivePath = () => {
    rafIdRef.current = null;
    if (livePathRef.current && activePointsRef.current) {
      livePathRef.current.setAttribute('d', buildSmoothSvgPath(activePointsRef.current));
    }
  };

  const handleBoardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!penMode) {
      if (e.target === boardRef.current) setSelectedId(null);
      return;
    }
    e.preventDefault();
    const pt = getBoardCoords(e.clientX, e.clientY);
    activePointsRef.current = [pt];
    if (livePathRef.current) {
      livePathRef.current.setAttribute('d', buildSmoothSvgPath([pt]));
    }
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (penMode && activePointsRef.current) {
      e.preventDefault();
      const pt = getBoardCoords(e.clientX, e.clientY);
      const pts = activePointsRef.current;
      const prev = pts[pts.length - 1];
      if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 1.5) {
        pts.push(pt);
        if (rafIdRef.current === null) {
          rafIdRef.current = window.requestAnimationFrame(flushLivePath);
        }
      }
      return;
    }

    if (!dragRef.current) return;
    const d = dragRef.current;
    const dx = (e.clientX - d.startX) / zoom;
    const dy = (e.clientY - d.startY) / zoom;

    if (d.mode === 'move') {
      updateCanvasElement(activeSection, d.id, {
        x: Math.max(0, Math.round(d.origX + dx)),
        y: Math.max(0, Math.round(d.origY + dy)),
      });
    } else {
      updateCanvasElement(activeSection, d.id, {
        width: Math.max(44, Math.round(d.origW + dx)),
        height: Math.max(44, Math.round(d.origH + dy)),
      });
    }
  };

  const handleBoardPointerUp = () => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (penMode && activePointsRef.current && activePointsRef.current.length > 1) {
      const pathData = buildSmoothSvgPath(activePointsRef.current);
      addDrawingOnPage(activeSection, pathData, penColor, penWidth);
    }
    activePointsRef.current = null;
    if (livePathRef.current) {
      livePathRef.current.setAttribute('d', '');
    }
    dragRef.current = null;
  };

  const startDrag = (
    e: React.PointerEvent,
    el: CanvasElement,
    mode: 'move' | 'resize',
  ) => {
    if (penMode) return;
    e.stopPropagation();
    setSelectedId(el.id);
    if (el.locked) return;
    dragRef.current = {
      id: el.id,
      mode,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
      origW: el.width,
      origH: el.height,
    };
  };

  return (
    <div className="paper-card mb-5 overflow-hidden border-2 border-[var(--accent-primary)]/40">
      {/* Creative Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[var(--border-dashed)] bg-[var(--bg-soft)]/70 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStickerPickerOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white"
          >
            <Sparkles className="h-3.5 w-3.5" /> + Sticker
          </button>
          <button
            type="button"
            onClick={() => setPhotoPickerOpen((p) => !p)}
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-paper)] bg-white px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)]"
          >
            <ImageIcon className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> + Photo
          </button>
          <button
            type="button"
            onClick={() => addTextOnPage(activeSection, 'Cozy note...')}
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-paper)] bg-white px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)]"
          >
            <Type className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> + Text
          </button>
          <button
            type="button"
            onClick={() => setPenMode((m) => !m)}
            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold ${
              penMode
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                : 'border-[var(--border-paper)] bg-white text-[var(--ink-primary)]'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" /> {penMode ? 'Drawing On' : 'Draw'}
          </button>

          {penMode && (
            <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-white px-2 py-1">
              <input
                type="color"
                value={penColor}
                onChange={(e) => setPenColor(e.target.value)}
                aria-label="Pen color"
                className="h-5 w-5 cursor-pointer border-0 bg-transparent"
              />
              <input
                type="range"
                min={1}
                max={10}
                value={penWidth}
                onChange={(e) => setPenWidth(Number(e.target.value))}
                aria-label="Pen width"
                className="w-16"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo(activeSection)}
            onClick={() => undoPage(activeSection)}
            aria-label="Undo"
            className="rounded-lg border border-[var(--border-paper)] bg-white p-1.5 text-[var(--ink-secondary)] disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo(activeSection)}
            onClick={() => redoPage(activeSection)}
            aria-label="Redo"
            className="rounded-lg border border-[var(--border-paper)] bg-white p-1.5 text-[var(--ink-secondary)] disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          {clipboardElement && (
            <button
              type="button"
              onClick={() => pasteElement(activeSection)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-white px-2 py-1 text-[11px] font-bold text-[var(--ink-primary)]"
            >
              <Clipboard className="h-3 w-3" /> Paste
            </button>
          )}
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
            aria-label="Zoom out"
            className="rounded-lg border border-[var(--border-paper)] bg-white p-1.5 text-[var(--ink-secondary)]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="text-[11px] font-bold text-[var(--ink-secondary)]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
            aria-label="Zoom in"
            className="rounded-lg border border-[var(--border-paper)] bg-white p-1.5 text-[var(--ink-secondary)]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCreativeCanvasOpen(false)}
            aria-label="Close creative canvas"
            className="rounded-lg border border-[var(--border-paper)] bg-white p-1.5 text-[var(--ink-secondary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Global Photo Picker Drawer */}
      {photoPickerOpen && (
        <div className="border-b border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-3">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-[var(--ink-primary)]">
            <span>Select from My Photos ({creative.photos.length})</span>
            <button
              type="button"
              onClick={() => setPhotoPickerOpen(false)}
              className="text-[11px] text-[var(--ink-muted)]"
            >
              Close
            </button>
          </div>
          {creative.photos.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">
              No photos yet. Upload or capture photos in Photo Journal first!
            </p>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {creative.photos.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    placePhotoOnPage(activeSection, p);
                    setPhotoPickerOpen(false);
                  }}
                  className="shrink-0 rounded-xl border border-[var(--border-paper)] bg-white p-1 hover:border-[var(--accent-primary)]"
                >
                  <img
                    src={p.dataUrl}
                    alt={p.name}
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Selected Element Inspector */}
      {selectedEl && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-2 text-[11px]">
          <span className="font-bold capitalize text-[var(--accent-primary)]">
            {selectedEl.kind}
          </span>

          <label className="flex items-center gap-1 font-semibold text-[var(--ink-secondary)]">
            Rotate
            <input
              type="range"
              min={-180}
              max={180}
              value={selectedEl.rotation}
              disabled={selectedEl.locked}
              onChange={(e) =>
                updateCanvasElement(activeSection, selectedEl.id, {
                  rotation: Number(e.target.value),
                })
              }
              className="w-16"
            />
          </label>

          <label className="flex items-center gap-1 font-semibold text-[var(--ink-secondary)]">
            Opacity
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.05}
              value={selectedEl.opacity}
              disabled={selectedEl.locked}
              onChange={(e) =>
                updateCanvasElement(activeSection, selectedEl.id, {
                  opacity: Number(e.target.value),
                })
              }
              className="w-14"
            />
          </label>

          {selectedEl.kind === 'photo' && (
            <select
              value={selectedEl.frameStyle ?? 'polaroid'}
              disabled={selectedEl.locked}
              onChange={(e) =>
                updateCanvasElement(activeSection, selectedEl.id, {
                  frameStyle: e.target.value as PhotoFrameStyle,
                })
              }
              className="rounded-lg border border-[var(--border-paper)] bg-white px-2 py-1 text-[11px] font-semibold"
            >
              {PHOTO_FRAME_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          )}

          {selectedEl.kind === 'text' && (
            <input
              type="text"
              value={selectedEl.text ?? ''}
              disabled={selectedEl.locked}
              onChange={(e) =>
                updateCanvasElement(activeSection, selectedEl.id, { text: e.target.value })
              }
              className="w-36 rounded-lg border border-[var(--border-paper)] bg-white px-2 py-1 text-[11px]"
            />
          )}

          <button
            type="button"
            disabled={selectedEl.locked}
            onClick={() =>
              updateCanvasElement(activeSection, selectedEl.id, { flipX: !selectedEl.flipX })
            }
            title="Flip Horizontal"
            className="rounded border border-[var(--border-paper)] bg-white p-1"
          >
            <FlipHorizontal className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={selectedEl.locked}
            onClick={() =>
              updateCanvasElement(activeSection, selectedEl.id, { flipY: !selectedEl.flipY })
            }
            title="Flip Vertical"
            className="rounded border border-[var(--border-paper)] bg-white p-1"
          >
            <FlipVertical className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => bringForward(activeSection, selectedEl.id)}
            title="Bring Forward"
            className="rounded border border-[var(--border-paper)] bg-white p-1"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => sendBackward(activeSection, selectedEl.id)}
            title="Send Backward"
            className="rounded border border-[var(--border-paper)] bg-white p-1"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => duplicateCanvasElement(activeSection, selectedEl.id)}
            title="Duplicate"
            className="rounded border border-[var(--border-paper)] bg-white p-1"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => copyElement(selectedEl)}
            title="Copy to Clipboard"
            className="rounded border border-[var(--border-paper)] bg-white px-2 py-0.5 font-bold"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={() =>
              updateCanvasElement(activeSection, selectedEl.id, { locked: !selectedEl.locked })
            }
            title={selectedEl.locked ? 'Unlock' : 'Lock'}
            className="rounded border border-[var(--border-paper)] bg-white p-1"
          >
            {selectedEl.locked ? (
              <Lock className="h-3.5 w-3.5 text-amber-600" />
            ) : (
              <Unlock className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              deleteCanvasElement(activeSection, selectedEl.id);
              setSelectedId(null);
            }}
            title="Remove from page"
            className="rounded border border-rose-200 bg-rose-50 p-1 text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Interactive Creative Board */}
      <div className="overflow-auto bg-[var(--bg-paper)] p-3">
        <div
          ref={boardRef}
          onPointerDown={handleBoardPointerDown}
          onPointerMove={handleBoardPointerMove}
          onPointerUp={handleBoardPointerUp}
          onPointerCancel={handleBoardPointerUp}
          className={`relative h-[340px] w-full min-w-[540px] select-none overflow-hidden rounded-2xl border border-dashed border-[var(--border-dashed)] stationery-grid-bg ${
            penMode ? 'cursor-crosshair' : 'cursor-default'
          }`}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
            touchAction: penMode ? 'none' : 'pan-x pan-y',
          }}
        >
          {elements.length === 0 && !penMode && (
            <div className="pointer-events-none flex h-full items-center justify-center text-xs text-[var(--ink-muted)]">
              Add stickers, photos, text, or hand-drawn doodles to decorate this page!
            </div>
          )}

          {/* Drawings */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full">
            {elements
              .filter((e) => e.kind === 'drawing' && e.pathData)
              .map((d) => (
                <path
                  key={d.id}
                  d={d.pathData}
                  stroke={d.strokeColor ?? '#4A3C39'}
                  strokeWidth={d.strokeWidth ?? 3}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={d.opacity}
                />
              ))}
            <path
              ref={livePathRef}
              d=""
              stroke={penColor}
              strokeWidth={penWidth}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Stickers, Photos, Text */}
          {elements
            .filter((e) => e.kind !== 'drawing')
            .map((el) => {
              const isSelected = el.id === selectedId;
              const transform = `rotate(${el.rotation}deg) scaleX(${el.flipX ? -1 : 1}) scaleY(${
                el.flipY ? -1 : 1
              })`;
              return (
                <div
                  key={el.id}
                  onPointerDown={(e) => startDrag(e, el, 'move')}
                  style={{
                    left: el.x,
                    top: el.y,
                    width: el.width,
                    height: el.height,
                    zIndex: el.zIndex,
                    opacity: el.opacity,
                    transform,
                    touchAction: 'none',
                  }}
                  className={`absolute select-none ${
                    el.locked ? 'cursor-not-allowed' : 'cursor-move'
                  } ${isSelected ? 'ring-2 ring-[var(--accent-primary)] ring-offset-2 rounded-xl' : ''}`}
                >
                  {el.kind === 'sticker' && el.src && (
                    <img
                      src={el.src}
                      alt={el.label ?? 'Sticker'}
                      draggable={false}
                      className="h-full w-full object-contain pointer-events-none"
                    />
                  )}

                  {el.kind === 'photo' && el.src && (
                    <PhotoFrameRenderer
                      src={el.src}
                      alt={el.caption ?? 'Photo'}
                      frameStyle={el.frameStyle}
                      frameColor={el.frameColor}
                      frameBg={el.frameBg}
                      borderWidth={el.borderWidth}
                      caption={el.caption}
                      date={el.date}
                      crop={el.crop}
                      className="h-full w-full pointer-events-none"
                    />
                  )}

                  {el.kind === 'text' && (
                    <div
                      className={`flex h-full w-full items-center justify-center p-2 text-center leading-snug ${
                        el.fontFamily === 'hand' ? 'font-hand' : 'font-round'
                      }`}
                      style={{ color: el.textColor ?? '#3F3538', fontSize: el.fontSize ?? 22 }}
                    >
                      {el.text}
                    </div>
                  )}

                  {isSelected && !el.locked && (
                    <div
                      onPointerDown={(e) => startDrag(e, el, 'resize')}
                      title="Drag to resize"
                      className="absolute -right-2 -bottom-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-white bg-[var(--accent-primary)] shadow"
                    />
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
