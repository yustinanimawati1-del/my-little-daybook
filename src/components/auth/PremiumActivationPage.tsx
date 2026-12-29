import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { BearDoodle, FlowerDoodle, HeartDoodle } from '../doodles/DoodleIcons';

export const PremiumActivationPage: React.FC = () => {
  const {
    user,
    language,
    entitlement,
    entitlementLoading,
    redeemCode,
    refreshEntitlement,
    logout,
  } = useApp();

  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isId = language === 'id';
  const showDoodles =
    (user?.showDoodles ?? true) &&
    user?.theme !== 'minimal-mono' &&
    user?.theme !== 'burgundy-rose' &&
    user?.theme !== 'cloud-blue';
  const supabaseReady = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await redeemCode(code);
      if (!res.ok) {
        setError(res.message);
      } else {
        setSuccessMsg(
          isId
            ? 'Kode aktivasi berhasil! Membuka jurnal My Little Daybook kamu...'
            : 'Activation successful! Unlocking your My Little Daybook...',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const statusBadge = (() => {
    if (entitlement.premiumStatus === 'expired') {
      return isId ? 'Masa Aktif Berakhir' : 'Access Expired';
    }
    if (entitlement.premiumStatus === 'revoked') {
      return isId ? 'Akses Dicabut' : 'Access Revoked';
    }
    return isId ? 'Menunggu Aktivasi' : 'Activation Required';
  })();

  return (
    <div className="stationery-grid-bg flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg space-y-5">
        <div className="paper-card relative overflow-hidden p-6 sm:p-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              {showDoodles ? (
                <BearDoodle size={46} className="shrink-0" />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
                  <KeyRound className="h-5 w-5" />
                </div>
              )}
              <div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink-primary)]">
                  <Lock className="h-3 w-3 text-[var(--accent-primary)]" />
                  {statusBadge}
                </span>
                <h1 className="font-hand mt-1 text-3xl font-bold leading-tight text-[var(--ink-primary)]">
                  {isId ? 'Aktifkan Jurnal Premium' : 'Activate Your Daybook'}
                </h1>
              </div>
            </div>

            {showDoodles && <FlowerDoodle size={24} className="shrink-0 opacity-80" />}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {isId
              ? 'Masukkan kode aktivasi unik dari pembelian Anda untuk membuka seluruh fitur My Little Daybook. Setiap kode hanya dapat dipakai satu kali dan terhubung permanen ke akun Anda.'
              : 'Enter the unique activation code from your purchase to unlock all My Little Daybook features. Each code can be redeemed once and is permanently linked to your account.'}
          </p>

          {/* Signed-in account pill */}
          {user && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-xs">
              <div className="min-w-0">
                <span className="text-[var(--ink-muted)]">
                  {isId ? 'Masuk sebagai:' : 'Signed in as:'}{' '}
                </span>
                <span className="font-bold text-[var(--ink-primary)] break-all">{user.email}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void refreshEntitlement()}
                  disabled={entitlementLoading}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)] disabled:opacity-60"
                >
                  <RefreshCw className={`h-3 w-3 ${entitlementLoading ? 'animate-spin' : ''}`} />
                  {isId ? 'Cek Status' : 'Refresh'}
                </button>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
                >
                  <LogOut className="h-3 w-3" />
                  {isId ? 'Keluar' : 'Sign out'}
                </button>
              </div>
            </div>
          )}

          {!supabaseReady && (
            <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              <div className="font-bold">
                {isId ? 'Konfigurasi Server Diperlukan' : 'Backend Configuration Required'}
              </div>
              <p className="mt-1">
                {isId
                  ? 'Variabel VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY belum diatur, sehingga validasi kode aktivasi di server belum aktif.'
                  : 'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not configured yet. Server-side code validation requires Supabase.'}
              </p>
            </div>
          )}

          {/* Activation Code Form */}
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="activation-code-input"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]"
              >
                {isId ? 'Kode Aktivasi' : 'Activation Code'}
              </label>
              <input
                id="activation-code-input"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="MLD-XXXX-XXXX-XXXX"
                autoComplete="off"
                spellCheck={false}
                required
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-4 py-3 text-center font-mono text-base font-bold tracking-widest text-[var(--ink-primary)] placeholder:font-normal placeholder:tracking-normal placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !code.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {submitting
                ? isId
                  ? 'Memvalidasi di Server...'
                  : 'Verifying Code...'
                : isId
                  ? 'Aktifkan Sekarang'
                  : 'Activate My Daybook'}
            </button>
          </form>

          {/* Locked Features Preview */}
          <div className="mt-6 border-t border-dashed border-[var(--border-dashed)] pt-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>
                {isId ? 'Termasuk setelah aktivasi:' : 'Unlocked after activation:'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-[var(--ink-secondary)]">
              {[
                isId ? 'Daily & Calendar Planner' : 'Daily & Calendar Planner',
                isId ? 'Growth Garden & Hadiah' : 'Growth Garden & Rewards',
                isId ? 'Pelacak Siklus & Kebiasaan' : 'Cycle & Habit Trackers',
                isId ? 'Catatan & Letters to Future Me' : 'Notes & Letters to Future Me',
                isId ? 'Anggaran, Menu & Belanja' : 'Budget, Meals & Groceries',
                isId ? 'Sinkronisasi Cloud Pribadi' : 'Private Cloud Sync',
              ].map((feat) => (
                <div key={feat} className="flex items-center gap-1.5">
                  {showDoodles ? (
                    <HeartDoodle size={12} className="shrink-0" />
                  ) : (
                    <Lock className="h-3 w-3 shrink-0 text-[var(--accent-primary)]" />
                  )}
                  <span className="truncate">{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
