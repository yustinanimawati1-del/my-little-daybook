import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Edit3,
  Plus,
  Store,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { BusinessTransaction, BusinessTransactionType } from '../types';
import { StationeryCard } from '../components/ui/StationeryCard';
import { toLocalDateKey } from '../utils/dateUtils';

export const BusinessPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const currency = user?.currency || 'Rp';

  const profile = planner.businessProfile ?? {
    shopName: 'My Little Shop',
    monthlyTarget: 5000000,
  };
  const transactions = planner.businessTransactions ?? [];

  const [formType, setFormType] = useState<BusinessTransactionType>('sale');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('');
  const [txDate, setTxDate] = useState(() => toLocalDateKey(new Date()));
  const [platformOrNote, setPlatformOrNote] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const currentMonthPrefix = toLocalDateKey(new Date()).slice(0, 7);

  const monthlyTx = useMemo(() => {
    return transactions
      .filter((t) => t.date.startsWith(currentMonthPrefix))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, currentMonthPrefix]);

  const summary = useMemo(() => {
    const totalSales = monthlyTx
      .filter((t) => t.type === 'sale')
      .reduce((s, t) => s + t.totalAmount, 0);
    const totalExpenses = monthlyTx
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.totalAmount, 0);
    const netProfit = totalSales - totalExpenses;
    const target = Math.max(1, profile.monthlyTarget || 1);
    const pct = Math.min(100, Math.round((totalSales / target) * 100));
    return { totalSales, totalExpenses, netProfit, pct };
  }, [monthlyTx, profile.monthlyTarget]);

  const topProducts = useMemo(() => {
    const map: Record<string, { name: string; qty: number; revenue: number }> = {};
    transactions
      .filter((t) => t.type === 'sale')
      .forEach((t) => {
        const key = t.productName.trim().toLowerCase();
        if (!map[key]) {
          map[key] = { name: t.productName.trim(), qty: 0, revenue: 0 };
        }
        map[key].qty += t.quantity;
        map[key].revenue += t.totalAmount;
      });
    return Object.values(map)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [transactions]);

  if (!user) return null;

  const fmt = (n: number) =>
    `${currency} ${new Intl.NumberFormat('id-ID').format(Math.round(n))}`;

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const resetForm = () => {
    setEditingId(null);
    setProductName('');
    setQuantity('1');
    setUnitPrice('');
    setPlatformOrNote('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim()) return;
    const qty = Math.max(1, Number(quantity) || 1);
    const price = Math.max(0, Number(unitPrice) || 0);
    const payload: BusinessTransaction = {
      id: editingId ?? `bt-${Date.now()}`,
      type: formType,
      productName: productName.trim(),
      quantity: qty,
      unitPrice: price,
      totalAmount: qty * price,
      date: txDate,
      platformOrNote: platformOrNote.trim() || undefined,
    };

    updatePlanner((prev) => {
      const cur = prev.businessTransactions ?? [];
      return {
        ...prev,
        businessTransactions: editingId
          ? cur.map((t) => (t.id === editingId ? payload : t))
          : [payload, ...cur],
      };
    });
    resetForm();
    notify(
      editingId
        ? isId
          ? 'Transaksi diperbarui!'
          : 'Transaction updated!'
        : formType === 'sale'
          ? isId
            ? 'Penjualan tercatat!'
            : 'Sale recorded!'
          : isId
            ? 'Biaya tercatat!'
            : 'Expense recorded!',
    );
  };

  return (
    <div className="collage-grid-paper space-y-5 rounded-3xl border border-[var(--border-paper)]/70 p-3 sm:p-5">
      {/* Header */}
      <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/95 p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
              <Store className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div className="min-w-0 flex-1">
              <input
                type="text"
                value={profile.shopName}
                onChange={(e) =>
                  updatePlanner((prev) => ({
                    ...prev,
                    businessProfile: {
                      ...(prev.businessProfile ?? profile),
                      shopName: e.target.value,
                    },
                  }))
                }
                aria-label={isId ? 'Nama toko / brand' : 'Shop / brand name'}
                className="font-hand w-full truncate bg-transparent text-3xl font-bold leading-none text-[var(--ink-primary)] outline-none focus:underline"
              />
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                {isId
                  ? 'Catat penjualan cepat, biaya modal, dan pantau laba bersih bulan ini.'
                  : 'Track quick sales, expenses, and monthly net profit.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {toast && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <Check className="h-3.5 w-3.5" />
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                resetForm();
                setFormType('sale');
              }}
              className={`inline-flex min-h-[40px] items-center gap-1 rounded-full px-3.5 text-xs font-bold transition ${
                formType === 'sale'
                  ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                  : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)]'
              }`}
            >
              <Plus className="h-4 w-4" />
              <span>{isId ? 'Catat Penjualan' : 'Add Sale'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setFormType('expense');
              }}
              className={`inline-flex min-h-[40px] items-center gap-1 rounded-full px-3.5 text-xs font-bold transition ${
                formType === 'expense'
                  ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                  : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)]'
              }`}
            >
              <Plus className="h-4 w-4" />
              <span>{isId ? 'Catat Biaya' : 'Add Expense'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Monthly Summary Card + Target Omzet */}
      <StationeryCard className="bg-[var(--bg-card)]/95">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)]/70 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink-secondary)]">
              <TrendingUp className="h-4 w-4 text-emerald-600" />
              <span>{isId ? 'Total Pemasukan' : 'Total Sales'}</span>
            </div>
            <p className="font-hand mt-1 text-2xl font-bold text-[var(--ink-primary)]">
              {fmt(summary.totalSales)}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink-secondary)]">
              <TrendingDown className="h-4 w-4 text-rose-500" />
              <span>{isId ? 'Total Biaya / Modal' : 'Total Expenses'}</span>
            </div>
            <p className="font-hand mt-1 text-2xl font-bold text-[var(--ink-primary)]">
              {fmt(summary.totalExpenses)}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)]/60 p-3.5">
            <span className="text-xs font-bold text-[var(--ink-secondary)]">
              {isId ? 'Laba Bersih Bulan Ini' : 'Monthly Net Profit'}
            </span>
            <p className="font-hand mt-1 text-2xl font-bold text-[var(--ink-primary)]">
              {fmt(summary.netProfit)}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--ink-primary)]">
              {isId ? 'Target Omzet Bulanan' : 'Monthly Revenue Target'} ({summary.pct}%)
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[var(--ink-secondary)]">{currency}</span>
              <input
                type="number"
                min="0"
                value={profile.monthlyTarget}
                onChange={(e) =>
                  updatePlanner((prev) => ({
                    ...prev,
                    businessProfile: {
                      ...(prev.businessProfile ?? profile),
                      monthlyTarget: Math.max(0, Number(e.target.value) || 0),
                    },
                  }))
                }
                aria-label={isId ? 'Target omzet bulanan' : 'Monthly target'}
                className="w-32 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-bold text-[var(--ink-primary)] outline-none"
              />
            </div>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-card)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${summary.pct}%` }}
            />
          </div>
        </div>
      </StationeryCard>

      {/* Quick Sale / Expense Form + Best Sellers */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <StationeryCard className="bg-[var(--bg-card)]/95 lg:col-span-2">
          <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
            {editingId
              ? isId
                ? 'Edit Transaksi'
                : 'Edit Transaction'
              : formType === 'sale'
                ? isId
                  ? 'Catat Penjualan Cepat'
                  : 'Quick Sale Entry'
                : isId
                  ? 'Catat Biaya / Modal'
                  : 'Quick Expense Entry'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder={
                  formType === 'sale'
                    ? isId
                      ? 'Nama produk yang terjual...'
                      : 'Product sold...'
                    : isId
                      ? 'Nama biaya / bahan...'
                      : 'Expense item...'
                }
                className="sm:col-span-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none"
              />
              <input
                type="text"
                value={platformOrNote}
                onChange={(e) => setPlatformOrNote(e.target.value)}
                placeholder={isId ? 'Platform / catatan (Etsy, Lynk.id)...' : 'Platform / note...'}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder={isId ? 'Jumlah' : 'Qty'}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
              />
              <input
                type="number"
                min="0"
                required
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder={isId ? `Harga satuan (${currency})` : `Unit price (${currency})`}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
              />
              <input
                type="date"
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs text-[var(--ink-primary)] outline-none"
              />
              <button
                type="submit"
                className="min-h-[40px] rounded-xl bg-[var(--accent-primary)] px-3 text-xs font-bold text-white hover:opacity-95"
              >
                {editingId ? (isId ? 'Simpan' : 'Save') : isId ? 'Simpan Catatan' : 'Record'}
              </button>
            </div>
          </form>
        </StationeryCard>

        {/* Produk Terlaris */}
        <StationeryCard className="bg-[var(--bg-card)]/95">
          <h2 className="font-round mb-3 flex items-center gap-2 text-base font-bold text-[var(--ink-primary)]">
            <Award className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>{isId ? 'Produk Terlaris' : 'Best Sellers'}</span>
          </h2>
          {topProducts.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">
              {isId ? 'Belum ada data penjualan.' : 'No sales recorded yet.'}
            </p>
          ) : (
            <div className="space-y-2">
              {topProducts.map((tp, idx) => (
                <div
                  key={tp.name}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--ink-primary)]">
                      #{idx + 1} {tp.name}
                    </p>
                    <p className="text-[10px] text-[var(--ink-muted)]">{fmt(tp.revenue)}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--accent-primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink-primary)]">
                    {tp.qty}x
                  </span>
                </div>
              ))}
            </div>
          )}
        </StationeryCard>
      </div>

      {/* Monthly Transaction History */}
      <StationeryCard className="bg-[var(--bg-card)]/95">
        <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
          {isId ? 'Riwayat Transaksi Bulan Ini' : 'This Month’s Transactions'} ({monthlyTx.length})
        </h2>
        {monthlyTx.length === 0 ? (
          <p className="py-6 text-center text-xs text-[var(--ink-muted)]">
            {isId ? 'Belum ada transaksi bulan ini.' : 'No transactions this month yet.'}
          </p>
        ) : (
          <div className="space-y-2">
            {monthlyTx.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        t.type === 'sale'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {t.type === 'sale' ? (isId ? 'Penjualan' : 'Sale') : isId ? 'Biaya' : 'Expense'}
                    </span>
                    <span className="truncate text-sm font-bold text-[var(--ink-primary)]">
                      {t.productName}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                    {t.date} · {t.quantity}x @ {fmt(t.unitPrice)}
                    {t.platformOrNote ? ` · ${t.platformOrNote}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-bold ${
                      t.type === 'sale' ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {t.type === 'sale' ? '+' : '-'}
                    {fmt(t.totalAmount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(t.id);
                      setFormType(t.type);
                      setProductName(t.productName);
                      setQuantity(String(t.quantity));
                      setUnitPrice(String(t.unitPrice));
                      setTxDate(t.date);
                      setPlatformOrNote(t.platformOrNote ?? '');
                    }}
                    aria-label="Edit transaction"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updatePlanner((prev) => ({
                        ...prev,
                        businessTransactions: (prev.businessTransactions ?? []).filter(
                          (item) => item.id !== t.id,
                        ),
                      }))
                    }
                    aria-label="Delete transaction"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </StationeryCard>
    </div>
  );
};
