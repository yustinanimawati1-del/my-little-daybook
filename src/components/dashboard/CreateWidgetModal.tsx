import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { CustomWidget, CustomWidgetKind } from '../../types';
import { toLocalDateKey } from '../../utils/dateUtils';

const WIDGET_COLORS = ['#FFFDF9', '#FDF2F5', '#EEF8F4', '#FBE6A2', '#DCD4F5'];

export const CreateWidgetModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const { t, updatePlanner } = useApp();
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<CustomWidgetKind>('note');
  const [color, setColor] = useState(WIDGET_COLORS[1]);
  const [content, setContent] = useState('');
  const [targetDate, setTargetDate] = useState(() => toLocalDateKey(new Date()));
  const [checklistRaw, setChecklistRaw] = useState('');

  if (!open) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const widget: CustomWidget = {
      id: `cw-${Date.now()}`,
      title: title.trim(),
      kind,
      color,
      content: kind === 'note' ? content.trim() : undefined,
      targetDate: kind === 'countdown' ? targetDate : undefined,
      items:
        kind === 'checklist'
          ? checklistRaw
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
              .map((text, idx) => ({ id: `cwi-${Date.now()}-${idx}`, text, done: false }))
          : undefined,
    };

    updatePlanner((prev) => ({
      ...prev,
      customWidgets: [...(prev.customWidgets ?? []), widget],
    }));

    setTitle('');
    setContent('');
    setChecklistRaw('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('dashboard.createWidget')}
        className="paper-card w-full max-w-md p-5"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
            {t('dashboard.createWidget')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.cancel')}
            className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Widget title..."
            className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
          />

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'note', label: 'Sticky Note' },
                { id: 'countdown', label: 'Countdown' },
                { id: 'checklist', label: 'Checklist' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setKind(opt.id)}
                className={`rounded-xl border py-2 text-xs font-bold ${
                  kind === opt.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {kind === 'note' && (
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your sticky note..."
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs"
            />
          )}

          {kind === 'countdown' && (
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                Target Date
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
              />
            </div>
          )}

          {kind === 'checklist' && (
            <textarea
              rows={3}
              value={checklistRaw}
              onChange={(e) => setChecklistRaw(e.target.value)}
              placeholder="One item per line..."
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs"
            />
          )}

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-[var(--ink-secondary)]">Color:</span>
            {WIDGET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-6 w-6 rounded-full border ${
                  color === c ? 'ring-2 ring-[var(--accent-primary)]' : 'border-black/15'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold text-[var(--ink-secondary)]"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
            >
              {t('common.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
