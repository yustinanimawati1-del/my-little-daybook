import React, { useMemo, useState } from 'react';
import { Heart, Search, Send, Sparkles, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useCreative } from '../../context/CreativeContext';
import { BUILTIN_STICKERS, STICKER_CATEGORIES } from '../../data/builtinStickers';
import { pickText } from '../../i18n/translations';
import { svgToDataUrl } from '../../services/creativeStorage';
import type { NavSection } from '../../types';
import type { BuiltinSticker, CustomSticker, StickerCategory } from '../../types/creative';

export const UniversalStickerPickerModal: React.FC = () => {
  const { activeSection, language, t } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);

  const destinationPages: { id: NavSection; label: string }[] = [
    { id: 'dashboard', label: t('nav.dashboard') },
    { id: 'daily', label: t('nav.daily') },
    { id: 'calendar', label: t('nav.calendar') },
    { id: 'goals', label: t('nav.goals') },
    { id: 'habits', label: t('nav.habits') },
    { id: 'meals', label: t('nav.meals') },
    { id: 'groceries', label: t('nav.groceries') },
    { id: 'budget', label: t('nav.budget') },
    { id: 'notes', label: t('nav.notes') },
    { id: 'reminders', label: t('nav.reminders') },
  ];
  const {
    creative,
    stickerPickerOpen,
    setStickerPickerOpen,
    setCreativeCanvasOpen,
    placeBuiltinStickerOnPage,
    placeCustomStickerOnPage,
    toggleFavoriteSticker,
  } = useCreative();

  const [tab, setTab] = useState<'all' | 'custom' | 'favorites' | 'recent'>('all');
  const [category, setCategory] = useState<'All' | StickerCategory>('All');
  const [search, setSearch] = useState('');
  const [sendTarget, setSendTarget] = useState<{
    kind: 'builtin' | 'custom';
    sticker: BuiltinSticker | CustomSticker;
  } | null>(null);
  const [destPage, setDestPage] = useState<NavSection>(activeSection);

  const filteredBuiltin = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BUILTIN_STICKERS.filter((s) => {
      if (tab === 'favorites' && !creative.favoriteStickerIds.includes(s.id)) return false;
      if (tab === 'recent' && !creative.recentlyUsedStickerIds.includes(s.id)) return false;
      if (category !== 'All' && s.category !== category) return false;
      if (q) {
        return (
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.tags.some((t) => t.includes(q))
        );
      }
      return true;
    });
  }, [tab, category, search, creative.favoriteStickerIds, creative.recentlyUsedStickerIds]);

  const filteredCustom = useMemo(() => {
    const q = search.trim().toLowerCase();
    return creative.customStickers.filter((s) => {
      if (tab === 'favorites' && !s.favorite && !creative.favoriteStickerIds.includes(s.id)) {
        return false;
      }
      if (tab === 'recent' && !creative.recentlyUsedStickerIds.includes(s.id)) return false;
      if (category !== 'All' && s.category !== category) return false;
      if (q) {
        return s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
      }
      return true;
    });
  }, [
    creative.customStickers,
    creative.favoriteStickerIds,
    creative.recentlyUsedStickerIds,
    tab,
    category,
    search,
  ]);

  if (!stickerPickerOpen) return null;

  const handlePlaceBuiltin = (sticker: BuiltinSticker, target: NavSection = activeSection) => {
    placeBuiltinStickerOnPage(target, sticker);
    if (target === activeSection) {
      setCreativeCanvasOpen(true);
    }
    setStickerPickerOpen(false);
    setSendTarget(null);
  };

  const handlePlaceCustom = (sticker: CustomSticker, target: NavSection = activeSection) => {
    placeCustomStickerOnPage(target, sticker);
    if (target === activeSection) {
      setCreativeCanvasOpen(true);
    }
    setStickerPickerOpen(false);
    setSendTarget(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Universal Sticker Picker"
        className="paper-card flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[var(--border-dashed)] px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[var(--accent-primary)]" />
            <div>
              <h2 className="font-hand text-2xl font-bold leading-none text-[var(--ink-primary)]">
                {tx('Sticker Picker', 'Pemilih Stiker')}
              </h2>
              <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                {tx(
                  'Tap any sticker to place an independent instance on your current page',
                  'Ketuk stiker mana saja untuk menempelkannya di halaman ini'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStickerPickerOpen(false)}
              aria-label={tx('Close', 'Tutup')}
              className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tabs & Search */}
        <div className="space-y-3 border-b border-[var(--border-paper)] bg-[var(--bg-paper)] px-5 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-[var(--border-paper)] bg-white p-1">
              {(
                [
                  { id: 'all', label: tx('All Stickers', 'Semua Stiker') },
                  { id: 'custom', label: `${tx('My Stickers', 'Stikerku')} (${creative.customStickers.length})` },
                  { id: 'favorites', label: tx('Favorites', 'Favorit') },
                  { id: 'recent', label: tx('Recently Used', 'Baru Dipakai') },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    tab === item.id
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-52">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tx('Search stickers...', 'Cari stiker...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-white py-1.5 pr-3 pl-8 text-xs"
              />
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(['All', ...STICKER_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                  category === cat
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-paper)] bg-white text-[var(--ink-secondary)]'
                }`}
              >
                {cat === 'All' ? tx('All', 'Semua') : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Sticker Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {filteredCustom.length > 0 && (
            <div className="mb-5">
              <div className="mb-2 text-xs font-bold text-[var(--ink-secondary)]">
                {tx('My Custom Stickers', 'Stiker Kustomku')}
              </div>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                {filteredCustom.map((st) => {
                  const isFav = st.favorite || creative.favoriteStickerIds.includes(st.id);
                  return (
                    <div
                      key={st.id}
                      className="group relative flex flex-col items-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 hover:border-[var(--accent-primary)]"
                    >
                      <button
                        type="button"
                        onClick={() => handlePlaceCustom(st)}
                        className="flex w-full flex-col items-center"
                      >
                        <img
                          src={st.dataUrl}
                          alt={st.name}
                          className="h-14 w-14 object-contain"
                        />
                        <span className="mt-1 w-full truncate text-center text-[10px] font-bold text-[var(--ink-primary)]">
                          {st.name}
                        </span>
                      </button>
                      <div className="mt-1 flex w-full items-center justify-between px-1">
                        <button
                          type="button"
                          onClick={() => toggleFavoriteSticker(st.id)}
                          aria-label={tx('Toggle favorite', 'Tandai favorit')}
                          className={`p-0.5 ${isFav ? 'text-rose-500' : 'text-[var(--ink-muted)]'}`}
                        >
                          <Heart className={`h-3 w-3 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDestPage(activeSection);
                            setSendTarget({ kind: 'custom', sticker: st });
                          }}
                          title={tx('Use Sticker In...', 'Gunakan Stiker di...')}
                          className="p-0.5 text-[10px] font-bold text-[var(--accent-primary)] hover:underline"
                        >
                          <Send className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab !== 'custom' && (
            <div>
              <div className="mb-2 text-xs font-bold text-[var(--ink-secondary)]">
                {tx('Built-in Stickers', 'Stiker Bawaan')} ({filteredBuiltin.length})
              </div>
              {filteredBuiltin.length === 0 ? (
                <p className="py-8 text-center text-xs text-[var(--ink-muted)]">
                  {tx('No stickers match your filter.', 'Tidak ada stiker yang cocok dengan filter.')}
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                  {filteredBuiltin.map((st) => {
                    const isFav = creative.favoriteStickerIds.includes(st.id);
                    return (
                      <div
                        key={st.id}
                        className="group relative flex flex-col items-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 hover:border-[var(--accent-primary)]"
                      >
                        <button
                          type="button"
                          onClick={() => handlePlaceBuiltin(st)}
                          className="flex w-full flex-col items-center"
                        >
                          <img
                            src={svgToDataUrl(st.svg)}
                            alt={st.name}
                            className="h-14 w-14 object-contain"
                          />
                          <span className="mt-1 w-full truncate text-center text-[10px] font-bold text-[var(--ink-primary)]">
                            {st.name}
                          </span>
                        </button>
                        <div className="mt-1 flex w-full items-center justify-between px-1">
                          <button
                            type="button"
                            onClick={() => toggleFavoriteSticker(st.id)}
                            aria-label={tx('Toggle favorite', 'Tandai favorit')}
                            className={`p-0.5 ${isFav ? 'text-rose-500' : 'text-[var(--ink-muted)]'}`}
                          >
                            <Heart className={`h-3 w-3 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDestPage(activeSection);
                              setSendTarget({ kind: 'builtin', sticker: st });
                            }}
                            title={tx('Use Sticker In...', 'Gunakan Stiker di...')}
                            className="p-0.5 text-[var(--accent-primary)]"
                          >
                            <Send className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Use Sticker In... Sub-bar */}
        {sendTarget && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-paper)] bg-[var(--bg-soft)] px-5 py-3">
            <div className="text-xs font-bold text-[var(--ink-primary)]">
              {tx('Send', 'Kirim')} “{sendTarget.sticker.name}” {tx('to:', 'ke:')}
            </div>
            <div className="flex items-center gap-2">
              <select
                value={destPage}
                onChange={(e) => setDestPage(e.target.value as NavSection)}
                className="rounded-xl border border-[var(--border-paper)] bg-white px-2.5 py-1.5 text-xs font-semibold"
              >
                {destinationPages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  if (sendTarget.kind === 'builtin') {
                    handlePlaceBuiltin(sendTarget.sticker as BuiltinSticker, destPage);
                  } else {
                    handlePlaceCustom(sendTarget.sticker as CustomSticker, destPage);
                  }
                }}
                className="rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white"
              >
                {tx('Place Sticker', 'Tempel Stiker')}
              </button>
              <button
                type="button"
                onClick={() => setSendTarget(null)}
                className="text-xs font-bold text-[var(--ink-secondary)]"
              >
                {t('common.cancel')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
