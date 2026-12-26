import React from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCreative } from '../context/CreativeContext';
import { pickText } from '../i18n/translations';
import { StationeryCard } from '../components/ui/StationeryCard';

export const TrashPage: React.FC = () => {
  const { language, locale, t } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);
  const { creative, restoreTrashItem, permanentlyDeleteTrashItem, emptyTrash } = useCreative();

  const handlePermanentDelete = (id: string, title: string) => {
    if (
      !window.confirm(
        tx(
          `Permanently delete "${title}"? This cannot be undone.`,
          `Hapus permanen "${title}"? Tindakan ini tidak dapat dibatalkan.`,
        ),
      )
    )
      return;
    permanentlyDeleteTrashItem(id);
  };

  const handleEmptyTrash = () => {
    if (creative.trash.length === 0) return;
    if (
      !window.confirm(
        tx(
          `Permanently delete all ${creative.trash.length} item(s) in Trash? This cannot be undone.`,
          `Hapus permanen semua ${creative.trash.length} item di Sampah? Tindakan ini tidak dapat dibatalkan.`,
        ),
      )
    ) {
      return;
    }
    emptyTrash();
  };

  return (
    <div className="space-y-5">
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <Trash2 className="h-7 w-7 text-[var(--accent-primary)] shrink-0" />
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {t('trash.title')}
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {t('trash.subtitle')}
            </p>
          </div>
        </div>

        {creative.trash.length > 0 && (
          <button
            type="button"
            onClick={handleEmptyTrash}
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            {tx('Empty Trash', 'Kosongkan Sampah')} ({creative.trash.length})
          </button>
        )}
      </div>

      {creative.trash.length === 0 ? (
        <StationeryCard className="p-10 text-center">
          <p className="text-sm font-semibold text-[var(--ink-secondary)]">
            {tx(
              'Your Trash is empty! Everything you’ve kept is safe.',
              'Sampahmu kosong! Semua catatanmu aman.',
            )}
          </p>
        </StationeryCard>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {creative.trash.map((item) => (
            <StationeryCard key={item.id} className="flex items-center justify-between gap-3 p-3.5">
              <div className="flex items-center gap-3 min-w-0">
                {item.previewUrl ? (
                  <img
                    src={item.previewUrl}
                    alt={item.title}
                    className="h-12 w-12 shrink-0 rounded-xl border border-[var(--border-paper)] object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-xs font-bold uppercase text-[var(--accent-primary)]">
                    {item.type}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-[var(--ink-primary)]">
                    {item.title}
                  </div>
                  <div className="text-[10px] capitalize text-[var(--ink-muted)]">
                    {item.type} · {tx('Deleted', 'Dihapus')}{' '}
                    {new Date(item.deletedAt).toLocaleDateString(locale)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => restoreTrashItem(item.id)}
                  title={tx('Restore', 'Pulihkan')}
                  aria-label={`Restore ${item.title}`}
                  className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] p-1.5 text-emerald-700 hover:bg-emerald-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePermanentDelete(item.id, item.title)}
                  title={tx('Permanently Delete', 'Hapus Permanen')}
                  aria-label={`Permanently delete ${item.title}`}
                  className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </StationeryCard>
          ))}
        </div>
      )}
    </div>
  );
};
