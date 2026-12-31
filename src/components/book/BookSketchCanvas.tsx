import React, { useCallback, useEffect, useRef } from 'react';
import type { StudentStroke, StudentStrokePoint } from '../../types';

export type BookDrawTool = 'pen' | 'marker' | 'eraser';

interface BookSketchCanvasProps {
  strokes: StudentStroke[];
  active: boolean;
  tool: BookDrawTool;
  color: string;
  width: number;
  stylusOnly: boolean;
  onCommitStrokes: (next: StudentStroke[], prev: StudentStroke[]) => void;
}

function drawBookStroke(ctx: CanvasRenderingContext2D, stroke: StudentStroke) {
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

export const BookSketchCanvas: React.FC<BookSketchCanvasProps> = ({
  strokes,
  active,
  tool,
  color,
  width,
  stylusOnly,
  onCommitStrokes,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const liveStrokeRef = useRef<StudentStroke | null>(null);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(200, canvas.clientWidth);
    const h = Math.max(200, canvas.clientHeight);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    strokes.forEach((s) => drawBookStroke(ctx, s));
    if (liveStrokeRef.current) {
      drawBookStroke(ctx, liveStrokeRef.current);
    }
  }, [strokes]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => redraw());
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [redraw]);

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>): StudentStrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.round((e.clientX - rect.left) * 10) / 10,
      y: Math.round((e.clientY - rect.top) * 10) / 10,
      pressure: e.pressure && e.pressure > 0 ? e.pressure : 0.5,
    };
  };

  const eraseAt = (pt: StudentStrokePoint) => {
    const threshold = 16;
    const hit = strokes.some((s) =>
      s.points.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) <= threshold + s.width / 2),
    );
    if (!hit) return;
    const next = strokes.filter(
      (s) =>
        !s.points.some(
          (p) => Math.hypot(p.x - pt.x, p.y - pt.y) <= threshold + s.width / 2,
        ),
    );
    onCommitStrokes(next, strokes);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active) return;
    if (stylusOnly && e.pointerType !== 'pen' && e.pointerType !== 'mouse') return;

    const pt = getPt(e);
    e.currentTarget.setPointerCapture(e.pointerId);

    if (tool === 'eraser') {
      eraseAt(pt);
      return;
    }

    liveStrokeRef.current = {
      id: `bstr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      tool: tool === 'marker' ? 'marker' : 'pen',
      color,
      width: tool === 'marker' ? width * 3.2 : width,
      alpha: tool === 'marker' ? 0.35 : 1,
      points: [pt],
    };
    redraw();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active) return;
    if (stylusOnly && e.pointerType !== 'pen' && e.pointerType !== 'mouse') return;
    const pt = getPt(e);

    if (tool === 'eraser' && e.buttons > 0) {
      eraseAt(pt);
      return;
    }

    if (!liveStrokeRef.current) return;
    liveStrokeRef.current.points.push(pt);
    redraw();
  };

  const finishStroke = () => {
    const finished = liveStrokeRef.current;
    liveStrokeRef.current = null;
    if (!finished || finished.points.length === 0) return;
    onCommitStrokes([...strokes, finished], strokes);
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishStroke}
      onPointerCancel={finishStroke}
      style={{ touchAction: active ? 'none' : 'auto' }}
      className={`absolute inset-0 z-10 h-full w-full ${
        active
          ? 'pointer-events-auto cursor-crosshair'
          : 'pointer-events-none'
      }`}
    />
  );
};
