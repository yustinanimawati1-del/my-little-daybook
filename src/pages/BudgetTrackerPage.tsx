import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../data/countries';
import { pickText } from '../i18n/translations';
import type { BudgetTransaction, FinancialGoal, TransactionType } from '../types';
import { formatDateByPreference, toLocalDateKey } from '../utils/dateUtils';
import { ChickDoodle, HeartDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';
import { PageIllustration } from '../components/ui/PageIllustration';

const SPENDING_CATEGORIES = [
  'Groceries',
  'Dining & Tea',
  'Bills & Utilities',
  'Stationery & Gifts',
  'Transport',
  'Health',
  'Other',
];

export const BudgetTrackerPage: React.FC = () => {
  const { user, language, t, planner, updatePlanner } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);
  const catLabel = (c: string) =>
    c === 'Groceries'
      ? tx('Groceries', 'Belanja')
      : c === 'Dining & Tea'
        ? tx('Dining & Tea', 'Makan & Minum')
        : c === 'Bills & Utilities'
          ? tx('Bills & Utilities', 'Tagihan & Utilitas')
          : c === 'Stationery & Gifts'
            ? tx('Stationery & Gifts', 'Alat Tulis & Hadiah')
            : c === 'Transport'
              ? tx('Transport', 'Transportasi')
              : c === 'Health'
                ? tx('Health', 'Kesehatan')
                : c === 'Other'
                  ? tx('Other', 'Lainnya')
                  : c === 'Salary / Stipend'
                    ? tx('Salary / Stipend', 'Gaji / Uang Saku')
                    : c === 'Savings Jar'
                      ? tx('Savings Jar', 'Celengan Tabungan')
                      : c === 'Laptop Fund'
                        ? tx('Laptop Fund', 'Dana Laptop')
                        : c;
  const [txFilter, setTxFilter] = useState<'all' | TransactionType>('all');
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);

  // Transaction form state
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [txTitle, setTxTitle] = useState('');
  const [txCategory, setTxCategory] = useState('Groceries');
  const [txAmount, setTxAmount] = useState('');
  const [txDate, setTxDate] = useState(() => toLocalDateKey(new Date()));
  const [txNotes, setTxNotes] = useState('');

  // Financial Goal form state
  const [fgTitle, setFgTitle] = useState('');
  const [fgTarget, setFgTarget] = useState('');
  const [fgSaved, setFgSaved] = useState('0');

  if (!user) return null;

  const showDoodles = user.showDoodles;
  const transactions = planner.budgetTransactions ?? [];
  const financialGoals = planner.financialGoals ?? [];
  const monthlyBudget = planner.budget.monthlyBudget;

  const totals = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const expenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const savings = transactions
      .filter((t) => t.type === 'savings')
      .reduce((s, t) => s + t.amount, 0);
    return { income, expenses, savings };
  }, [transactions]);

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      map[tx.category] = (map[tx.category] ?? 0) + tx.amount;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [transactions]);

  const filteredTx = useMemo(() => {
    const list =
      txFilter === 'all' ? transactions : transactions.filter((t) => t.type === txFilter);
    return [...list].sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, txFilter]);

  const syncBudgetSummary = (txs: BudgetTransaction[], nextLimit = monthlyBudget) => {
    const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const savings = txs.filter((t) => t.type === 'savings').reduce((s, t) => s + t.amount, 0);
    return { monthlyBudget: nextLimit, income, expenses, savings };
  };

  const openNewTx = () => {
    setEditingTxId(null);
    setTxType('expense');
    setTxTitle('');
    setTxCategory('Groceries');
    setTxAmount('');
    setTxDate(toLocalDateKey(new Date()));
    setTxNotes('');
    setTxModalOpen(true);
  };

  const openEditTx = (tx: BudgetTransaction) => {
    setEditingTxId(tx.id);
    setTxType(tx.type);
    setTxTitle(tx.title);
    setTxCategory(tx.category);
    setTxAmount(String(tx.amount));
    setTxDate(tx.date);
    setTxNotes(tx.notes ?? '');
    setTxModalOpen(true);
  };

  const saveTx = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(0, Number(txAmount) || 0);
    if (!txTitle.trim() || amt <= 0) return;

    const item: BudgetTransaction = {
      id: editingTxId ?? `tx-${Date.now()}`,
      date: txDate,
      type: txType,
      category: txCategory.trim() || 'Other',
      title: txTitle.trim(),
      amount: amt,
      notes: txNotes.trim() || undefined,
    };

    updatePlanner((prev) => {
      const current = prev.budgetTransactions ?? [];
      const nextTxs = editingTxId
        ? current.map((t) => (t.id === editingTxId ? item : t))
        : [item, ...current];
      return {
        ...prev,
        budgetTransactions: nextTxs,
        budget: syncBudgetSummary(nextTxs, prev.budget.monthlyBudget),
      };
    });
    setTxModalOpen(false);
  };

  const deleteTx = (id: string) => {
    if (!window.confirm('Delete this transaction?')) return;
    updatePlanner((prev) => {
      const nextTxs = (prev.budgetTransactions ?? []).filter((t) => t.id !== id);
      return {
        ...prev,
        budgetTransactions: nextTxs,
        budget: syncBudgetSummary(nextTxs, prev.budget.monthlyBudget),
      };
    });
  };

  const updateMonthlyLimit = (val: number) => {
    const clean = Math.max(0, val || 0);
    updatePlanner((prev) => ({
      ...prev,
      budget: { ...prev.budget, monthlyBudget: clean },
    }));
  };

  const saveFinancialGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Math.max(1, Number(fgTarget) || 0);
    const saved = Math.max(0, Number(fgSaved) || 0);
    if (!fgTitle.trim()) return;
    const goal: FinancialGoal = {
      id: `fg-${Date.now()}`,
      title: fgTitle.trim(),
      targetAmount: target,
      savedAmount: saved,
    };
    updatePlanner((prev) => ({
      ...prev,
      financialGoals: [...(prev.financialGoals ?? []), goal],
    }));
    setFgTitle('');
    setFgTarget('');
    setFgSaved('0');
    setGoalModalOpen(false);
  };

  const addSavedToGoal = (id: string, delta: number) => {
    updatePlanner((prev) => ({
      ...prev,
      financialGoals: (prev.financialGoals ?? []).map((g) =>
        g.id === id ? { ...g, savedAmount: Math.max(0, g.savedAmount + delta) } : g,
      ),
    }));
  };

  const deleteFinancialGoal = (id: string) => {
    if (!window.confirm('Delete this financial goal?')) return;
    updatePlanner((prev) => ({
      ...prev,
      financialGoals: (prev.financialGoals ?? []).filter((g) => g.id !== id),
    }));
  };

  const spentPct = Math.min(
    100,
    Math.round((totals.expenses / Math.max(1, monthlyBudget)) * 100),
  );
  const netRemaining = totals.income - totals.expenses - totals.savings;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <PageIllustration
            page="budget"
            alt={t('budget.title')}
            fallback={<ChickDoodle size={38} className="shrink-0" />}
          />
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {t('budget.title')}
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {user.currency}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openNewTx}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-95 sm:self-center"
        >
          <Plus className="h-4 w-4" /> {t('budget.addTx')}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StationeryCard className="bg-[var(--bg-soft-alt)]/70">
          <div className="text-[11px] font-bold text-[var(--ink-secondary)]">{t('dashboard.income')}</div>
          <div className="font-hand mt-1 text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
            {formatCurrency(totals.income, user.currency)}
          </div>
        </StationeryCard>
        <StationeryCard className="bg-[var(--bg-soft)]/70">
          <div className="text-[11px] font-bold text-[var(--ink-secondary)]">{t('budget.expenses')}</div>
          <div className="font-hand mt-1 text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
            {formatCurrency(totals.expenses, user.currency)}
          </div>
        </StationeryCard>
        <StationeryCard className="bg-[var(--accent-butter)]/45">
          <div className="text-[11px] font-bold text-[var(--ink-secondary)]">{t('dashboard.savedLabel')}</div>
          <div className="font-hand mt-1 text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
            {formatCurrency(totals.savings, user.currency)}
          </div>
        </StationeryCard>
        <StationeryCard>
          <div className="text-[11px] font-bold text-[var(--ink-secondary)]">{t('budget.unallocated')}</div>
          <div className="font-hand mt-1 text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
            {formatCurrency(netRemaining, user.currency)}
          </div>
        </StationeryCard>
      </div>

      {/* Visual Reports + Financial Goals */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <StationeryCard washi washiColor="var(--accent-butter)">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                {tx('Monthly Budget & Category Chart', 'Anggaran Bulanan & Grafik Kategori')}
              </h2>
              <p className="text-[11px] text-[var(--ink-muted)]">
                {spentPct}% {tx('of', 'dari')} {formatCurrency(monthlyBudget, user.currency)}{' '}
                {tx('limit used', 'batas terpakai')}
              </p>
            </div>
            <label className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--ink-secondary)]">
              {tx('Limit:', 'Batas:')}
              <input
                type="number"
                min={0}
                value={monthlyBudget}
                onChange={(e) => updateMonthlyLimit(Number(e.target.value))}
                className="w-24 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1 text-xs font-bold text-[var(--ink-primary)]"
              />
            </label>
          </div>

          <div className="mb-4 h-3 w-full overflow-hidden rounded-full bg-[var(--bg-soft)]">
            <div
              className={`h-full rounded-full transition-all ${
                spentPct >= 90 ? 'bg-rose-400' : 'bg-[var(--accent-primary)]'
              }`}
              style={{ width: `${spentPct}%` }}
            />
          </div>

          <div className="space-y-2.5">
            {categoryBreakdown.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">
                {tx('No expenses recorded yet.', 'Belum ada pengeluaran yang dicatat.')}
              </p>
            ) : (
              categoryBreakdown.map(([cat, amount]) => {
                const pct = Math.round((amount / Math.max(1, totals.expenses)) * 100);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--ink-primary)]">{catLabel(cat)}</span>
                      <span className="font-bold text-[var(--ink-secondary)]">
                        {formatCurrency(amount, user.currency)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-paper)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-secondary)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </StationeryCard>

        {/* Financial Goals */}
        <StationeryCard washi washiColor="var(--accent-primary-soft)">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {showDoodles && <HeartDoodle size={20} />}
              <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                {tx('Financial Goals', 'Target Keuangan')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setGoalModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary-soft)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)]"
            >
              <Plus className="h-3.5 w-3.5" /> {tx('Add Goal', 'Tambah Target')}
            </button>
          </div>

          <div className="space-y-3">
            {financialGoals.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-4 text-center text-xs text-[var(--ink-muted)]">
                {tx(
                  'Add a savings jar or financial goal to track your progress.',
                  'Tambahkan celengan atau target keuangan untuk memantau progresmu.',
                )}
              </p>
            ) : (
              financialGoals.map((fg) => {
                const pct = Math.min(
                  100,
                  Math.round((fg.savedAmount / Math.max(1, fg.targetAmount)) * 100),
                );
                return (
                  <div
                    key={fg.id}
                    className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--ink-primary)]">{fg.title}</span>
                      <button
                        type="button"
                        onClick={() => deleteFinancialGoal(fg.id)}
                        aria-label={`Delete ${fg.title}`}
                        className="rounded p-1 text-[var(--ink-muted)] hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
                      <span>
                        {formatCurrency(fg.savedAmount, user.currency)} /{' '}
                        {formatCurrency(fg.targetAmount, user.currency)}
                      </span>
                      <span className="font-bold">{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-soft)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-primary)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-2 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => addSavedToGoal(fg.id, 25)}
                        className="rounded-lg border border-[var(--border-paper)] bg-white px-2 py-1 text-[10px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                      >
                        +25
                      </button>
                      <button
                        type="button"
                        onClick={() => addSavedToGoal(fg.id, 100)}
                        className="rounded-lg border border-[var(--border-paper)] bg-white px-2 py-1 text-[10px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                      >
                        +100
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </StationeryCard>
      </div>

      {/* Transactions List */}
      <StationeryCard>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
            {tx('Transactions', 'Transaksi')}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'income', 'expense', 'savings'] as const).map((filterType) => (
              <button
                key={filterType}
                type="button"
                onClick={() => setTxFilter(filterType)}
                className={`rounded-full border px-3 py-1 text-[11px] font-bold ${
                  txFilter === filterType
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                }`}
              >
                {filterType === 'all'
                  ? tx('All', 'Semua')
                  : filterType === 'income'
                    ? tx('Income', 'Pemasukan')
                    : filterType === 'expense'
                      ? tx('Expense', 'Pengeluaran')
                      : tx('Savings', 'Tabungan')}
              </button>
            ))}
          </div>
        </div>

        {filteredTx.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-6 text-center text-xs text-[var(--ink-muted)]">
            {tx('No transactions in this view.', 'Belum ada transaksi di tampilan ini.')}
          </p>
        ) : (
          <div className="space-y-2">
            {filteredTx.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[var(--ink-primary)]">{item.title}</span>
                    <span className="rounded-full bg-[var(--bg-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-secondary)]">
                      {catLabel(item.category)}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                    {formatDateByPreference(item.date, user.dateFormat)} ·{' '}
                    <span>
                      {item.type === 'income'
                        ? tx('Income', 'Pemasukan')
                        : item.type === 'savings'
                          ? tx('Savings', 'Tabungan')
                          : tx('Expense', 'Pengeluaran')}
                    </span>
                    {item.notes ? ` · ${item.notes}` : ''}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs font-extrabold ${
                      item.type === 'income'
                        ? 'text-emerald-700'
                        : item.type === 'savings'
                          ? 'text-amber-700'
                          : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    {item.type === 'income' ? '+' : '-'}
                    {formatCurrency(item.amount, user.currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditTx(item)}
                    aria-label={`Edit ${item.title}`}
                    className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTx(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="rounded p-1 text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </StationeryCard>

      {/* Transaction Modal */}
      {txModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingTxId ? tx('Edit Transaction', 'Edit Transaksi') : tx('Add Transaction', 'Tambah Transaksi')}
            className="paper-card w-full max-w-md p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {editingTxId ? tx('Edit Transaction', 'Edit Transaksi') : tx('Add Transaction', 'Tambah Transaksi')}
              </h2>
              <button
                type="button"
                onClick={() => setTxModalOpen(false)}
                aria-label={tx('Close', 'Tutup')}
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={saveTx} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(['expense', 'income', 'savings'] as TransactionType[]).map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => setTxType(tp)}
                    className={`rounded-xl border py-2 text-xs font-bold capitalize ${
                      txType === tp
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {tp === 'expense'
                      ? tx('Expense', 'Pengeluaran')
                      : tp === 'income'
                        ? tx('Income', 'Pemasukan')
                        : tx('Savings', 'Tabungan')}
                  </button>
                ))}
              </div>

              <input
                type="text"
                required
                value={txTitle}
                onChange={(e) => setTxTitle(e.target.value)}
                placeholder={tx('Description...', 'Deskripsi...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Amount', 'Jumlah')} ({user.currency})
                  </label>
                  <input
                    type="number"
                    required
                    min={0.01}
                    step="any"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Date', 'Tanggal')}
                  </label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {tx('Category', 'Kategori')}
                </label>
                <select
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                >
                  {SPENDING_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c === 'Groceries'
                        ? tx('Groceries', 'Belanja')
                        : c === 'Dining & Tea'
                          ? tx('Dining & Tea', 'Makan & Minum')
                          : c === 'Bills & Utilities'
                            ? tx('Bills & Utilities', 'Tagihan & Utilitas')
                            : c === 'Stationery & Gifts'
                              ? tx('Stationery & Gifts', 'Alat Tulis & Hadiah')
                              : c === 'Transport'
                                ? tx('Transport', 'Transportasi')
                                : c === 'Health'
                                  ? tx('Health', 'Kesehatan')
                                  : tx('Other', 'Lainnya')}
                    </option>
                  ))}
                  <option value="Salary / Stipend">{tx('Salary / Stipend', 'Gaji / Uang Saku')}</option>
                  <option value="Savings Jar">{tx('Savings Jar', 'Celengan Tabungan')}</option>
                </select>
              </div>

              <input
                type="text"
                value={txNotes}
                onChange={(e) => setTxNotes(e.target.value)}
                placeholder={tx('Notes (optional)...', 'Catatan (opsional)...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTxModalOpen(false)}
                  className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold text-[var(--ink-secondary)]"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  {editingTxId ? tx('Save Changes', 'Simpan Perubahan') : tx('Save Transaction', 'Simpan Transaksi')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Financial Goal Modal */}
      {goalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={tx('New Financial Goal', 'Target Keuangan Baru')}
            className="paper-card w-full max-w-sm p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {tx('New Savings Goal', 'Target Tabungan Baru')}
              </h2>
              <button
                type="button"
                onClick={() => setGoalModalOpen(false)}
                aria-label={tx('Close', 'Tutup')}
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={saveFinancialGoal} className="space-y-3">
              <input
                type="text"
                required
                value={fgTitle}
                onChange={(e) => setFgTitle(e.target.value)}
                placeholder={tx('Goal name (e.g., Kyoto Trip)...', 'Nama target (mis., Liburan)...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Target ({user.currency})
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={fgTarget}
                    onChange={(e) => setFgTarget(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Saved So Far', 'Terkumpul Saat Ini')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={fgSaved}
                    onChange={(e) => setFgSaved(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGoalModalOpen(false)}
                  className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold text-[var(--ink-secondary)]"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  {tx('Create Goal', 'Buat Target')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
