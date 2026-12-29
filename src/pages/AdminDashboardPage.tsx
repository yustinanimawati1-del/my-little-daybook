import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Ban,
  Check,
  Copy,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  adminGenerateCodes,
  adminListCodes,
  adminListUsers,
  adminRevokeCode,
  adminSetUserPremium,
} from '../services/premiumService';
import type { ActivationCodeRecord, AdminUserRecord } from '../types';
import { StationeryCard } from '../components/ui/StationeryCard';

export const AdminDashboardPage: React.FC = () => {
  const { isAdmin, language } = useApp();
  const isId = language === 'id';

  const [tab, setTab] = useState<'codes' | 'users'>('codes');
  const [codes, setCodes] = useState<ActivationCodeRecord[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Generator form state
  const [genCount, setGenCount] = useState(1);
  const [genDurationType, setGenDurationType] = useState<'lifetime' | 'timed'>('lifetime');
  const [genDays, setGenDays] = useState(30);
  const [genBatchLabel, setGenBatchLabel] = useState('');
  const [genNotes, setGenNotes] = useState('');
  const [generating, setGenerating] = useState(false);
  const [justGenerated, setJustGenerated] = useState<ActivationCodeRecord[]>([]);

  // Filters
  const [codeSearch, setCodeSearch] = useState('');
  const [codeStatusFilter, setCodeStatusFilter] = useState<'all' | 'available' | 'redeemed' | 'revoked'>('all');
  const [codeDurationFilter, setCodeDurationFilter] = useState<'all' | 'lifetime' | 'timed'>('all');
  const [userSearch, setUserSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3000);
  };

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [codeRows, userRows] = await Promise.all([adminListCodes(), adminListUsers()]);
      setCodes(codeRows);
      setUsers(userRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setGenerating(true);
    try {
      const created = await adminGenerateCodes({
        count: Math.min(100, Math.max(1, genCount)),
        durationType: genDurationType,
        durationDays: genDurationType === 'timed' ? Math.max(1, genDays) : null,
        batchLabel: genBatchLabel,
        notes: genNotes,
      });
      setJustGenerated(created);
      setCodes((prev) => [...created, ...prev]);
      showToast(
        isId
          ? `${created.length} kode aktivasi berhasil dibuat!`
          : `Generated ${created.length} activation code(s)!`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate codes.');
    } finally {
      setGenerating(false);
    }
  };

  const handleRevokeCode = async (codeId: string) => {
    setError(null);
    try {
      const updated = await adminRevokeCode(codeId);
      setCodes((prev) => prev.map((c) => (c.id === codeId ? updated : c)));
      showToast(isId ? 'Kode berhasil dicabut.' : 'Code revoked.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke code.');
    }
  };

  const handleUserPremium = async (
    userId: string,
    mode: 'lifetime' | 'timed30' | 'timed365' | 'revoke',
  ) => {
    setError(null);
    try {
      if (mode === 'lifetime') {
        await adminSetUserPremium({ userId, status: 'active', plan: 'lifetime', expiresAt: null });
      } else if (mode === 'timed30') {
        const exp = new Date(Date.now() + 30 * 86400000).toISOString();
        await adminSetUserPremium({ userId, status: 'active', plan: 'timed', expiresAt: exp });
      } else if (mode === 'timed365') {
        const exp = new Date(Date.now() + 365 * 86400000).toISOString();
        await adminSetUserPremium({ userId, status: 'active', plan: 'timed', expiresAt: exp });
      } else {
        await adminSetUserPremium({ userId, status: 'revoked', plan: 'free', expiresAt: null });
      }
      await loadAll();
      showToast(isId ? 'Status premium pengguna diperbarui.' : 'User premium status updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user.');
    }
  };

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const filteredCodes = useMemo(() => {
    const q = codeSearch.trim().toLowerCase();
    return codes.filter((c) => {
      if (codeStatusFilter !== 'all' && c.status !== codeStatusFilter) return false;
      if (codeDurationFilter !== 'all' && c.duration_type !== codeDurationFilter) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        (c.batch_label ?? '').toLowerCase().includes(q) ||
        (c.notes ?? '').toLowerCase().includes(q) ||
        (c.redeemed_by_email ?? '').toLowerCase().includes(q)
      );
    });
  }, [codes, codeSearch, codeStatusFilter, codeDurationFilter]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.email.toLowerCase().includes(q) ||
        (u.display_name ?? '').toLowerCase().includes(q),
    );
  }, [users, userSearch]);

  const stats = useMemo(() => {
    const available = codes.filter((c) => c.status === 'available').length;
    const redeemed = codes.filter((c) => c.status === 'redeemed').length;
    const activeUsers = users.filter((u) => u.premium_status === 'active').length;
    return { available, redeemed, activeUsers, totalUsers: users.length };
  }, [codes, users]);

  if (!isAdmin) {
    return (
      <StationeryCard>
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <ShieldAlert className="h-10 w-10 text-rose-500" />
          <h2 className="font-hand mt-3 text-2xl font-bold text-[var(--ink-primary)]">
            {isId ? 'Akses Khusus Admin' : 'Admin Access Required'}
          </h2>
          <p className="mt-1 max-w-md text-xs text-[var(--ink-secondary)]">
            {isId
              ? 'Halaman ini hanya tersedia untuk akun admin yang terverifikasi di server.'
              : 'This dashboard is restricted to server-verified admin accounts.'}
          </p>
        </div>
      </StationeryCard>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-paper)] bg-[var(--bg-soft)] px-3 py-0.5 text-[11px] font-bold text-[var(--ink-primary)]">
            <Shield className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{isId ? 'Panel Admin Aman' : 'Secure Admin Console'}</span>
          </div>
          <h1 className="font-hand mt-1 text-3xl font-bold text-[var(--ink-primary)]">
            {isId ? 'Admin Aktivasi & Pengguna' : 'Admin Activation & Users'}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {notice && (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              {notice}
            </span>
          )}
          <button
            type="button"
            onClick={() => void loadAll()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            {isId ? 'Muat Ulang' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StationeryCard>
          <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">
            {isId ? 'Kode Tersedia' : 'Available Codes'}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[var(--ink-primary)]">
            {stats.available}
          </div>
        </StationeryCard>
        <StationeryCard>
          <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">
            {isId ? 'Kode Terpakai' : 'Redeemed Codes'}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[var(--ink-primary)]">
            {stats.redeemed}
          </div>
        </StationeryCard>
        <StationeryCard>
          <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">
            {isId ? 'Pengguna Premium' : 'Premium Users'}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[var(--ink-primary)]">
            {stats.activeUsers}
          </div>
        </StationeryCard>
        <StationeryCard>
          <div className="text-[11px] font-semibold text-[var(--ink-secondary)]">
            {isId ? 'Total Pengguna' : 'Total Users'}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[var(--ink-primary)]">
            {stats.totalUsers}
          </div>
        </StationeryCard>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('codes')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === 'codes'
              ? 'bg-[var(--accent-primary)] text-white shadow-xs'
              : 'border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
          }`}
        >
          <KeyRound className="h-3.5 w-3.5" />
          {isId ? 'Kode Aktivasi' : 'Activation Codes'} ({codes.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === 'users'
              ? 'bg-[var(--accent-primary)] text-white shadow-xs'
              : 'border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          {isId ? 'Pengguna Terdaftar' : 'Registered Users'} ({users.length})
        </button>
      </div>

      {tab === 'codes' && (
        <div className="space-y-5">
          {/* Code Generator */}
          <StationeryCard>
            <h2 className="font-round mb-3 flex items-center gap-2 text-base font-bold text-[var(--ink-primary)]">
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
              {isId ? 'Buat Kode Aktivasi Baru' : 'Generate Activation Codes'}
            </h2>
            <form onSubmit={(e) => void handleGenerate(e)} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Jumlah Kode (1–100)' : 'Quantity (1–100)'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={genCount}
                  onChange={(e) => setGenCount(Number(e.target.value) || 1)}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Jenis Akses' : 'Access Duration'}
                </label>
                <select
                  value={genDurationType}
                  onChange={(e) => setGenDurationType(e.target.value as 'lifetime' | 'timed')}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                >
                  <option value="lifetime">{isId ? 'Seumur Hidup (Lifetime)' : 'Lifetime'}</option>
                  <option value="timed">{isId ? 'Berbatas Waktu (Hari)' : 'Time-Limited (Days)'}</option>
                </select>
              </div>

              {genDurationType === 'timed' && (
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {isId ? 'Durasi (Hari)' : 'Duration (Days)'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={3650}
                    value={genDays}
                    onChange={(e) => setGenDays(Number(e.target.value) || 30)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Label Batch (Opsional)' : 'Batch Label (Optional)'}
                </label>
                <input
                  type="text"
                  value={genBatchLabel}
                  onChange={(e) => setGenBatchLabel(e.target.value)}
                  placeholder="Etsy-Batch-1"
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Catatan (Opsional)' : 'Notes (Optional)'}
                </label>
                <input
                  type="text"
                  value={genNotes}
                  onChange={(e) => setGenNotes(e.target.value)}
                  placeholder={isId ? 'Untuk pembeli Etsy...' : 'For Etsy customers...'}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={generating}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white shadow-xs hover:opacity-95 disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {generating
                    ? isId
                      ? 'Membuat...'
                      : 'Generating...'
                    : isId
                      ? 'Buat Kode'
                      : 'Generate'}
                </button>
              </div>
            </form>

            {justGenerated.length > 0 && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-900">
                    {isId ? 'Kode Baru Siap Disalin:' : 'Newly Generated Codes:'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(justGenerated.map((c) => c.code).join('\n'), 'copy-all')
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 border border-emerald-200"
                  >
                    {copiedId === 'copy-all' ? (
                      <>
                        <Check className="h-3 w-3" /> {isId ? 'Tersalin' : 'Copied'}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> {isId ? 'Salin Semua' : 'Copy All'}
                      </>
                    )}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {justGenerated.map((c) => (
                    <code
                      key={c.id}
                      className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 font-mono text-xs font-bold text-emerald-950"
                    >
                      {c.code}
                    </code>
                  ))}
                </div>
              </div>
            )}
          </StationeryCard>

          {/* Search & Filter Codes */}
          <StationeryCard>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="text"
                  value={codeSearch}
                  onChange={(e) => setCodeSearch(e.target.value)}
                  placeholder={isId ? 'Cari kode, batch, atau email...' : 'Search code, batch, or email...'}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] py-2 pl-8 pr-3 text-xs text-[var(--ink-primary)]"
                />
              </div>
              <select
                value={codeStatusFilter}
                onChange={(e) =>
                  setCodeStatusFilter(e.target.value as 'all' | 'available' | 'redeemed' | 'revoked')
                }
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
              >
                <option value="all">{isId ? 'Semua Status' : 'All Statuses'}</option>
                <option value="available">{isId ? 'Tersedia' : 'Available'}</option>
                <option value="redeemed">{isId ? 'Terpakai' : 'Redeemed'}</option>
                <option value="revoked">{isId ? 'Dicabut' : 'Revoked'}</option>
              </select>
              <select
                value={codeDurationFilter}
                onChange={(e) =>
                  setCodeDurationFilter(e.target.value as 'all' | 'lifetime' | 'timed')
                }
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
              >
                <option value="all">{isId ? 'Semua Paket' : 'All Plans'}</option>
                <option value="lifetime">Lifetime</option>
                <option value="timed">{isId ? 'Berbatas Waktu' : 'Timed'}</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-paper)] text-[11px] text-[var(--ink-secondary)]">
                    <th className="py-2 pr-3">{isId ? 'Kode' : 'Code'}</th>
                    <th className="py-2 pr-3">{isId ? 'Paket' : 'Plan'}</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">{isId ? 'Dipakai Oleh' : 'Redeemed By'}</th>
                    <th className="py-2 pr-3">Batch</th>
                    <th className="py-2 text-right">{isId ? 'Aksi' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-paper)]">
                  {filteredCodes.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-[var(--ink-muted)]">
                        {isId ? 'Belum ada kode yang cocok.' : 'No matching codes found.'}
                      </td>
                    </tr>
                  ) : (
                    filteredCodes.map((c) => (
                      <tr key={c.id} className="hover:bg-[var(--bg-soft)]/40">
                        <td className="py-2.5 pr-3 font-mono font-bold text-[var(--ink-primary)]">
                          {c.code}
                        </td>
                        <td className="py-2.5 pr-3 text-[var(--ink-secondary)]">
                          {c.duration_type === 'lifetime'
                            ? 'Lifetime'
                            : `${c.duration_days ?? 30}d`}
                        </td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              c.status === 'available'
                                ? 'bg-emerald-100 text-emerald-800'
                                : c.status === 'redeemed'
                                  ? 'bg-sky-100 text-sky-800'
                                  : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-[var(--ink-secondary)]">
                          {c.redeemed_by_email ? (
                            <div>
                              <div className="font-semibold text-[var(--ink-primary)]">
                                {c.redeemed_by_email}
                              </div>
                              {c.redeemed_at && (
                                <div className="text-[10px] text-[var(--ink-muted)]">
                                  {new Date(c.redeemed_at).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-2.5 pr-3 text-[var(--ink-muted)]">
                          {c.batch_label || '—'}
                        </td>
                        <td className="py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void copyText(c.code, c.id)}
                              className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1 text-[11px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                            >
                              {copiedId === c.id ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                            {c.status === 'available' && (
                              <button
                                type="button"
                                onClick={() => void handleRevokeCode(c.id)}
                                title={isId ? 'Cabut kode' : 'Revoke code'}
                                className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                              >
                                <Ban className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </StationeryCard>
        </div>
      )}

      {tab === 'users' && (
        <StationeryCard>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
              {isId ? 'Daftar Pengguna & Akses Premium' : 'Registered Users & Premium Access'}
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={isId ? 'Cari email atau nama...' : 'Search email or name...'}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] py-2 pl-8 pr-3 text-xs text-[var(--ink-primary)]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-paper)] text-[11px] text-[var(--ink-secondary)]">
                  <th className="py-2 pr-3">{isId ? 'Pengguna' : 'User'}</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">{isId ? 'Paket / Berlaku' : 'Plan / Expires'}</th>
                  <th className="py-2 text-right">{isId ? 'Kelola Akses' : 'Manage Access'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-paper)]">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[var(--ink-muted)]">
                      {isId ? 'Tidak ada pengguna ditemukan.' : 'No users found.'}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[var(--bg-soft)]/40">
                      <td className="py-2.5 pr-3">
                        <div className="font-bold text-[var(--ink-primary)]">{u.display_name}</div>
                        <div className="text-[11px] text-[var(--ink-secondary)]">{u.email}</div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="rounded-full bg-[var(--bg-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-primary)]">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            u.premium_status === 'active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : u.premium_status === 'revoked' || u.premium_status === 'expired'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {u.premium_status}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-[var(--ink-secondary)]">
                        {u.premium_status === 'active'
                          ? u.premium_plan === 'lifetime'
                            ? 'Lifetime'
                            : u.premium_expires_at
                              ? `Until ${new Date(u.premium_expires_at).toLocaleDateString()}`
                              : 'Timed'
                          : '—'}
                      </td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => void handleUserPremium(u.id, 'lifetime')}
                            className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1 text-[10px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                          >
                            Lifetime
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleUserPremium(u.id, 'timed30')}
                            className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1 text-[10px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                          >
                            +30d
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleUserPremium(u.id, 'timed365')}
                            className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] px-2 py-1 text-[10px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                          >
                            +1y
                          </button>
                          {u.premium_status === 'active' && u.role !== 'admin' && (
                            <button
                              type="button"
                              onClick={() => void handleUserPremium(u.id, 'revoke')}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-700 hover:bg-rose-100"
                            >
                              {isId ? 'Cabut' : 'Revoke'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </StationeryCard>
      )}
    </div>
  );
};
