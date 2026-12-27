import React, { useState } from 'react';
import { Check, Edit3, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../data/countries';
import { pickText } from '../i18n/translations';
import type { GroceryItem } from '../types';
import { ShoppingBasketDoodle, StrawberryDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';
import { PageIllustration } from '../components/ui/PageIllustration';

export const GroceryListPage: React.FC = () => {
  const { user, language, t, planner, updatePlanner } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'need' | 'want'>('need');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('pcs');
  const [estimatedPrice, setEstimatedPrice] = useState('0');
  const [notes, setNotes] = useState('');

  if (!user) return null;

  const showDoodles = user.showDoodles;
  const items = planner.groceryItems ?? [];
  const needItems = items.filter((i) => i.category === 'need');
  const wantItems = items.filter((i) => i.category === 'want');

  const totalCost = items.reduce((sum, i) => sum + (i.estimatedPrice || 0), 0);
  const remainingCost = items
    .filter((i) => !i.purchased)
    .reduce((sum, i) => sum + (i.estimatedPrice || 0), 0);
  const purchasedCount = items.filter((i) => i.purchased).length;

  const syncDashboardGroceries = (nextItems: GroceryItem[]) =>
    nextItems.slice(0, 5).map((g) => ({
      id: g.id,
      name: g.name,
      category: g.category,
      quantity: `${g.quantity}${g.unit ? ` ${g.unit}` : ''}`,
      estimatedPrice: g.estimatedPrice,
      purchased: g.purchased,
    }));

  const openNewItem = (presetCategory: 'need' | 'want' = 'need') => {
    setEditingId(null);
    setName('');
    setCategory(presetCategory);
    setQuantity('1');
    setUnit('');
    setEstimatedPrice('0');
    setNotes('');
    setModalOpen(true);
  };

  const openEditItem = (item: GroceryItem) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setQuantity(item.quantity);
    setUnit(item.unit);
    setEstimatedPrice(String(item.estimatedPrice));
    setNotes(item.notes);
    setModalOpen(true);
  };

  const saveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updatePlanner((prev) => {
      const current = prev.groceryItems ?? [];
      let nextItems: GroceryItem[];
      if (editingId) {
        nextItems = current.map((i) =>
          i.id === editingId
            ? {
                ...i,
                name: name.trim(),
                category,
                quantity: quantity.trim() || '1',
                unit: unit.trim(),
                estimatedPrice: Math.max(0, Number(estimatedPrice) || 0),
                notes: notes.trim(),
              }
            : i,
        );
      } else {
        const created: GroceryItem = {
          id: `gro-${Date.now()}`,
          name: name.trim(),
          category,
          quantity: quantity.trim() || '1',
          unit: unit.trim(),
          estimatedPrice: Math.max(0, Number(estimatedPrice) || 0),
          purchased: false,
          notes: notes.trim(),
        };
        nextItems = [created, ...current];
      }
      return {
        ...prev,
        groceryItems: nextItems,
        groceries: syncDashboardGroceries(nextItems),
      };
    });
    setModalOpen(false);
  };

  const togglePurchased = (id: string) => {
    updatePlanner((prev) => {
      const nextItems = (prev.groceryItems ?? []).map((i) =>
        i.id === id ? { ...i, purchased: !i.purchased } : i,
      );
      return {
        ...prev,
        groceryItems: nextItems,
        groceries: syncDashboardGroceries(nextItems),
      };
    });
  };

  const deleteItem = (id: string) => {
    if (!window.confirm('Remove this grocery item?')) return;
    updatePlanner((prev) => {
      const nextItems = (prev.groceryItems ?? []).filter((i) => i.id !== id);
      return {
        ...prev,
        groceryItems: nextItems,
        groceries: syncDashboardGroceries(nextItems),
      };
    });
  };

  const clearPurchased = () => {
    if (purchasedCount === 0) return;
    if (!window.confirm(`Clear ${purchasedCount} purchased item(s) from the list?`)) return;
    updatePlanner((prev) => {
      const nextItems = (prev.groceryItems ?? []).filter((i) => !i.purchased);
      return {
        ...prev,
        groceryItems: nextItems,
        groceries: syncDashboardGroceries(nextItems),
      };
    });
  };

  const renderCategoryCard = (
    title: string,
    subtitle: string,
    cat: 'need' | 'want',
    list: GroceryItem[],
    washiColor: string,
  ) => {
    const subtotal = list.reduce((s, i) => s + (i.estimatedPrice || 0), 0);
    return (
      <StationeryCard washi washiColor={washiColor}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">{title}</h2>
            <p className="text-[11px] text-[var(--ink-muted)]">
              {subtitle} · {tx('Est.', 'Perkiraan')} {formatCurrency(subtotal, user.currency)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openNewItem(cat)}
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary-soft)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" /> {t('common.add')}
          </button>
        </div>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-6 text-center text-xs text-[var(--ink-muted)]">
            {tx(`Nothing in ${title} yet.`, `Belum ada item di ${title}.`)}
          </div>
        ) : (
          <div className="space-y-2">
            {list.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-2 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
              >
                <button
                  type="button"
                  onClick={() => togglePurchased(item.id)}
                  className="flex flex-1 items-start gap-2.5 text-left min-w-0"
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      item.purchased
                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                        : 'border-[var(--border-dashed)] bg-white'
                    }`}
                  >
                    {item.purchased && <Check className="h-3 w-3" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-bold ${
                        item.purchased
                          ? 'line-through text-[var(--ink-muted)]'
                          : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {item.name}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
                      <span>
                        {item.quantity}
                        {item.unit ? ` ${item.unit}` : ''}
                      </span>
                      {item.estimatedPrice > 0 && (
                        <span className="font-semibold">
                          · {formatCurrency(item.estimatedPrice, user.currency)}
                        </span>
                      )}
                    </div>
                    {item.notes && (
                      <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{item.notes}</p>
                    )}
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditItem(item)}
                    aria-label={`Edit ${item.name}`}
                    className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </StationeryCard>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <PageIllustration
            page="groceries"
            alt={t('groceries.title')}
            fallback={<ShoppingBasketDoodle size={38} className="shrink-0" />}
          />
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {t('groceries.title')}
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {t('groceries.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {purchasedCount > 0 && (
            <button
              type="button"
              onClick={clearPurchased}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
            >
              {tx('Clear Purchased', 'Hapus yang Sudah Dibeli')} ({purchasedCount})
            </button>
          )}
          <button
            type="button"
            onClick={() => openNewItem('need')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-95"
          >
            <Plus className="h-4 w-4" /> {t('groceries.addItem')}
          </button>
        </div>
      </div>

      {/* Cost Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StationeryCard className="bg-[var(--bg-soft)]/70">
          <div className="text-xs font-bold text-[var(--ink-secondary)]">
            {tx('Estimated Total', 'Perkiraan Total')}
          </div>
          <div className="font-hand mt-1 text-3xl font-bold text-[var(--ink-primary)]">
            {formatCurrency(totalCost, user.currency)}
          </div>
        </StationeryCard>
        <StationeryCard className="bg-[var(--bg-soft-alt)]/70">
          <div className="text-xs font-bold text-[var(--ink-secondary)]">
            {tx('Remaining to Buy', 'Sisa yang Perlu Dibeli')}
          </div>
          <div className="font-hand mt-1 text-3xl font-bold text-[var(--ink-primary)]">
            {formatCurrency(remainingCost, user.currency)}
          </div>
        </StationeryCard>
        <StationeryCard className="flex items-center gap-3">
          {showDoodles && <StrawberryDoodle size={34} className="shrink-0" />}
          <div>
            <div className="text-xs font-bold text-[var(--ink-primary)]">
              {tx('Basket Progress', 'Progres Keranjang')}
            </div>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              {purchasedCount} {tx('of', 'dari')} {items.length} {tx('items checked off', 'item sudah dibeli')}
            </p>
          </div>
        </StationeryCard>
      </div>

      {/* Need vs Want Columns */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {renderCategoryCard(
          t('groceries.needToBuy'),
          tx('Everyday essentials & meal ingredients', 'Kebutuhan harian & bahan masakan'),
          'need',
          needItems,
          'var(--accent-secondary-soft)',
        )}
        {renderCategoryCard(
          t('groceries.wantToBuy'),
          tx('Special snacks, teas & cozy extras', 'Camilan spesial & barang tambahan'),
          'want',
          wantItems,
          'var(--accent-butter)',
        )}
      </div>

      {/* Grocery Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit Grocery Item' : 'Add Grocery Item'}
            className="paper-card w-full max-w-md p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {editingId ? tx('Edit Grocery Item', 'Edit Item Belanja') : tx('Add Grocery Item', 'Tambah Item Belanja')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={saveItem} className="space-y-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={tx('Item name...', 'Nama barang...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Category', 'Kategori')}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as 'need' | 'want')}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  >
                    <option value="need">{t('groceries.needToBuy')}</option>
                    <option value="want">{t('groceries.wantToBuy')}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Est. Price', 'Perkiraan Harga')} ({user.currency})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={estimatedPrice}
                    onChange={(e) => setEstimatedPrice(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Quantity', 'Jumlah')}
                  </label>
                  <input
                    type="text"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Unit', 'Satuan')}
                  </label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder={tx('e.g., pack, kg, tin', 'mis. bungkus, kg, kaleng')}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={tx('Notes (brand, store, etc.)...', 'Catatan (merek, toko, dll.)...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold text-[var(--ink-secondary)]"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  {editingId ? tx('Save Item', 'Simpan Item') : tx('Add to List', 'Tambah ke Daftar')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
