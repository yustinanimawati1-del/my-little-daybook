import React, { useMemo, useState } from 'react';
import { Edit3, FolderPlus, Heart, Search, Send, Sparkles, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCreative } from '../context/CreativeContext';
import { BUILTIN_STICKERS } from '../data/builtinStickers';
import { svgToDataUrl } from '../services/creativeStorage';
import type { NavSection } from '../types';
import { FlowerDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';

const PAGES: { id: NavSection; label: string }[] = [
  { id: 'dashboard', label: 'Home Dashboard' },
  { id: 'daily', label: 'Daily Planner' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'goals', label: 'Goals' },
  { id: 'habits', label: 'Habit Tracker' },
  { id: 'notes', label: 'Notes' },
  { id: 'budget', label: 'Budget & Savings' },
];

export const MyCollectionPage: React.FC = () => {
  const { setActiveSection, t } = useApp();
  const {
    creative,
    updatePhoto,
    deletePhoto,
    updateCustomSticker,
    deleteCustomSticker,
    toggleFavoriteSticker,
    createCollection,
    deleteCollection,
    placePhotoOnPage,
    placeCustomStickerOnPage,
    placeBuiltinStickerOnPage,
    setCreativeCanvasOpen,
  } = useCreative();

  const [tab, setTab] = useState<'all' | 'photos' | 'stickers' | 'favorites' | 'recent' | 'folders'>(
    'all',
  );
  const [search, setSearch] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [newFolderName, setNewFolderName] = useState('');
  const [renameTarget, setRenameTarget] = useState<{
    kind: 'photo' | 'sticker';
    id: string;
    name: string;
    collectionId?: string;
  } | null>(null);
  const [useTarget, setUseTarget] = useState<{
    kind: 'photo' | 'custom_sticker' | 'builtin_sticker';
    id: string;
    name: string;
  } | null>(null);
  const [destPage, setDestPage] = useState<NavSection>('daily');

  const q = search.trim().toLowerCase();

  const photos = useMemo(
    () =>
      creative.photos.filter((p) => {
        if (selectedFolder !== 'all' && p.collectionId !== selectedFolder) return false;
        if (tab === 'favorites' && !p.favorite) return false;
        if (q) return p.name.toLowerCase().includes(q) || p.caption.toLowerCase().includes(q);
        return true;
      }),
    [creative.photos, selectedFolder, tab, q],
  );

  const customStickers = useMemo(
    () =>
      creative.customStickers.filter((s) => {
        if (selectedFolder !== 'all' && s.collectionId !== selectedFolder) return false;
        if (tab === 'favorites' && !s.favorite && !creative.favoriteStickerIds.includes(s.id)) {
          return false;
        }
        if (tab === 'recent' && !creative.recentlyUsedStickerIds.includes(s.id)) return false;
        if (q) return s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
        return true;
      }),
    [
      creative.customStickers,
      creative.favoriteStickerIds,
      creative.recentlyUsedStickerIds,
      selectedFolder,
      tab,
      q,
    ],
  );

  const favoriteBuiltin = useMemo(
    () =>
      BUILTIN_STICKERS.filter(
        (b) =>
          creative.favoriteStickerIds.includes(b.id) &&
          (!q || b.name.toLowerCase().includes(q)),
      ),
    [creative.favoriteStickerIds, q],
  );

  const recentBuiltin = useMemo(
    () =>
      creative.recentlyUsedStickerIds
        .map((id) => BUILTIN_STICKERS.find((b) => b.id === id))
        .filter((b): b is NonNullable<typeof b> => Boolean(b))
        .filter((b) => !q || b.name.toLowerCase().includes(q)),
    [creative.recentlyUsedStickerIds, q],
  );

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    createCollection(newFolderName.trim());
    setNewFolderName('');
  };

  const handleSaveRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget) return;
    if (renameTarget.kind === 'photo') {
      updatePhoto(renameTarget.id, {
        name: renameTarget.name,
        caption: renameTarget.name,
        collectionId: renameTarget.collectionId || undefined,
      });
    } else {
      updateCustomSticker(renameTarget.id, {
        name: renameTarget.name,
        collectionId: renameTarget.collectionId || undefined,
      });
    }
    setRenameTarget(null);
  };

  const handlePlaceUseTarget = () => {
    if (!useTarget) return;
    if (useTarget.kind === 'photo') {
      const p = creative.photos.find((x) => x.id === useTarget.id);
      if (p) placePhotoOnPage(destPage, p);
    } else if (useTarget.kind === 'custom_sticker') {
      const s = creative.customStickers.find((x) => x.id === useTarget.id);
      if (s) placeCustomStickerOnPage(destPage, s);
    } else {
      const b = BUILTIN_STICKERS.find((x) => x.id === useTarget.id);
      if (b) placeBuiltinStickerOnPage(destPage, b);
    }
    setUseTarget(null);
    setCreativeCanvasOpen(true);
    setActiveSection(destPage);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <FlowerDoodle size={32} className="shrink-0" />
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {t('collection.title')}
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {creative.photos.length} photos · {creative.customStickers.length} custom stickers ·{' '}
              {creative.collections.length} collections
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search photos, stickers..."
            className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] py-2 pr-3 pl-9 text-xs"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: 'All Assets' },
              { id: 'photos', label: 'My Photos' },
              { id: 'stickers', label: 'My Custom Stickers' },
              { id: 'favorites', label: 'Favorites' },
              { id: 'recent', label: 'Recently Used' },
              { id: 'folders', label: 'Collections' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                tab === item.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <select
          value={selectedFolder}
          onChange={(e) => setSelectedFolder(e.target.value)}
          aria-label="Filter by collection folder"
          className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-semibold"
        >
          <option value="all">All Collections</option>
          {creative.collections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Collections Management Tab */}
      {tab === 'folders' && (
        <StationeryCard>
          <form onSubmit={handleCreateFolder} className="mb-4 flex gap-2">
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="New collection name..."
              className="min-w-0 flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
            >
              <FolderPlus className="h-4 w-4" /> Create
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {creative.collections.map((col) => (
              <div
                key={col.id}
                className="flex items-center justify-between rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3.5"
              >
                <div>
                  <div className="text-sm font-bold text-[var(--ink-primary)]">{col.name}</div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    {creative.photos.filter((p) => p.collectionId === col.id).length} photos ·{' '}
                    {creative.customStickers.filter((s) => s.collectionId === col.id).length}{' '}
                    stickers
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete collection "${col.name}"?`)) {
                      deleteCollection(col.id);
                    }
                  }}
                  aria-label={`Delete ${col.name}`}
                  className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </StationeryCard>
      )}

      {/* Photos Section */}
      {(tab === 'all' || tab === 'photos' || tab === 'favorites') && (
        <StationeryCard>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
              My Photos ({photos.length})
            </h2>
            <button
              type="button"
              onClick={() => setActiveSection('photos')}
              className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
            >
              Open Photo Journal →
            </button>
          </div>
          {photos.length === 0 ? (
            <p className="py-4 text-center text-xs text-[var(--ink-muted)]">
              No photos in this view yet.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {photos.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2"
                >
                  <img
                    src={p.dataUrl}
                    alt={p.name}
                    className="aspect-square w-full rounded-xl object-cover"
                  />
                  <div className="mt-1.5 truncate text-xs font-bold text-[var(--ink-primary)]">
                    {p.caption || p.name}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updatePhoto(p.id, { favorite: !p.favorite })}
                        className={p.favorite ? 'text-rose-500' : 'text-[var(--ink-muted)]'}
                      >
                        <Heart className={`h-3.5 w-3.5 ${p.favorite ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setRenameTarget({
                            kind: 'photo',
                            id: p.id,
                            name: p.caption || p.name,
                            collectionId: p.collectionId,
                          })
                        }
                        className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePhoto(p.id)}
                        className="text-[var(--ink-muted)] hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setUseTarget({ kind: 'photo', id: p.id, name: p.caption || p.name })
                      }
                      className="inline-flex items-center gap-0.5 rounded-lg bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[10px] font-bold"
                    >
                      <Send className="h-2.5 w-2.5" /> Use
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </StationeryCard>
      )}

      {/* Custom Stickers Section */}
      {(tab === 'all' || tab === 'stickers' || tab === 'favorites' || tab === 'recent') && (
        <StationeryCard>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
              My Custom Stickers ({customStickers.length})
            </h2>
            <button
              type="button"
              onClick={() => setActiveSection('stickers')}
              className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
            >
              Create Sticker →
            </button>
          </div>
          {customStickers.length === 0 ? (
            <p className="py-4 text-center text-xs text-[var(--ink-muted)]">
              No custom stickers in this view yet.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6">
              {customStickers.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col items-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5"
                >
                  <img src={s.dataUrl} alt={s.name} className="h-14 w-14 object-contain" />
                  <div className="mt-1 w-full truncate text-center text-[11px] font-bold text-[var(--ink-primary)]">
                    {s.name}
                  </div>
                  <div className="mt-1.5 flex w-full items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleFavoriteSticker(s.id)}
                        className={s.favorite ? 'text-rose-500' : 'text-[var(--ink-muted)]'}
                      >
                        <Heart className={`h-3 w-3 ${s.favorite ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setRenameTarget({
                            kind: 'sticker',
                            id: s.id,
                            name: s.name,
                            collectionId: s.collectionId,
                          })
                        }
                        className="text-[var(--ink-muted)]"
                      >
                        <Edit3 className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCustomSticker(s.id)}
                        className="text-[var(--ink-muted)] hover:text-rose-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setUseTarget({ kind: 'custom_sticker', id: s.id, name: s.name })
                      }
                      className="rounded-lg bg-[var(--accent-primary-soft)] px-1.5 py-0.5 text-[10px] font-bold"
                    >
                      Use
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </StationeryCard>
      )}

      {/* Favorite & Recent Built-in Stickers */}
      {(tab === 'favorites' || tab === 'recent') && (
        <StationeryCard>
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
              {tab === 'favorites' ? 'Favorite Built-in Stickers' : 'Recently Used Stickers'}
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {(tab === 'favorites' ? favoriteBuiltin : recentBuiltin).map((b) => (
              <div
                key={b.id}
                className="flex flex-col items-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2"
              >
                <img src={svgToDataUrl(b.svg)} alt={b.name} className="h-12 w-12 object-contain" />
                <span className="mt-1 w-full truncate text-center text-[10px] font-bold">
                  {b.name}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setUseTarget({ kind: 'builtin_sticker', id: b.id, name: b.name })
                  }
                  className="mt-1 rounded-lg bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[10px] font-bold"
                >
                  Use In...
                </button>
              </div>
            ))}
          </div>
        </StationeryCard>
      )}

      {/* Rename & Organize Modal */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
          <div className="paper-card w-full max-w-sm p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold">Rename & Organize</h2>
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="rounded-full border border-[var(--border-paper)] p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveRename} className="space-y-3">
              <input
                type="text"
                required
                value={renameTarget.name}
                onChange={(e) => setRenameTarget({ ...renameTarget, name: e.target.value })}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
              />
              <select
                value={renameTarget.collectionId ?? ''}
                onChange={(e) =>
                  setRenameTarget({ ...renameTarget, collectionId: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
              >
                <option value="">No Collection</option>
                {creative.collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRenameTarget(null)}
                  className="rounded-xl border border-[var(--border-paper)] px-3.5 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Use Asset In... Modal */}
      {useTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
          <div className="paper-card w-full max-w-sm p-5">
            <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
              Use “{useTarget.name}” In...
            </h2>
            <select
              value={destPage}
              onChange={(e) => setDestPage(e.target.value as NavSection)}
              className="mt-3 w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-bold"
            >
              {PAGES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUseTarget(null)}
                className="rounded-xl border border-[var(--border-paper)] px-3.5 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePlaceUseTarget}
                className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
              >
                Place & Open
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
