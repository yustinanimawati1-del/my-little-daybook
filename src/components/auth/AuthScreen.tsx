import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, HelpCircle, Mail, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { OAuthProviderId } from '../../services/authService';
import { BearDoodle } from '../doodles/DoodleIcons';

type AuthView = 'main' | 'otp-email' | 'otp-verify';
type FooterDoc = 'terms' | 'privacy' | 'cookies' | 'support' | null;

const GoogleIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const MicrosoftIcon: React.FC = () => (
  <svg width="17" height="17" viewBox="0 0 23 23" aria-hidden="true">
    <rect x="1" y="1" width="10" height="10" fill="#F25022" />
    <rect x="12" y="1" width="10" height="10" fill="#7FBA00" />
    <rect x="1" y="12" width="10" height="10" fill="#00A4EF" />
    <rect x="12" y="12" width="10" height="10" fill="#FFB900" />
  </svg>
);

const AppleIcon: React.FC = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
  </svg>
);

export const AuthScreen: React.FC = () => {
  const { loginWithOAuth, requestOtp, verifyOtp, loginGuest } = useApp();

  const [view, setView] = useState<AuthView>('main');
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [footerDoc, setFooterDoc] = useState<FooterDoc>(null);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  const handleOAuth = async (provider: OAuthProviderId) => {
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await loginWithOAuth(provider);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memulai proses masuk.');
      setSubmitting(false);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await requestOtp(email);
      setDevCode(res.devCode ?? null);
      setOtpDigits(['', '', '', '', '', '']);
      setResendSeconds(60);
      setView('otp-verify');
      setNotice(`Kode 6 digit telah dikirim ke ${email.trim().toLowerCase()}.`);
      window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim kode OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await verifyOtp(email, otpDigits.join(''));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verifikasi kode gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpChange = (index: number, raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '');
    if (!digitsOnly) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    // Handle multi-digit paste or autofill
    if (digitsOnly.length > 1) {
      const next = [...otpDigits];
      for (let i = 0; i < 6; i++) {
        next[i] = digitsOnly[i] ?? '';
      }
      setOtpDigits(next);
      const focusIdx = Math.min(digitsOnly.length, 5);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = digitsOnly;
    setOtpDigits(next);
    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    otpRefs.current[Math.min(pasted.length - 1, 5)]?.focus();
  };

  return (
    <div className="stationery-grid-bg relative flex min-h-screen flex-col justify-between px-4 py-6 sm:px-6">
      {/* Top Bar with Help (?) icon on top-right */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-end">
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          aria-label="Bantuan & Panduan Login"
          title="Bantuan & FAQ Login"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)] shadow-2xs transition hover:bg-[var(--bg-soft)] hover:text-[var(--ink-primary)]"
        >
          <HelpCircle className="h-5 w-5" />
        </button>
      </div>

      {/* Centered Minimal Goodnotes-inspired + Kawaii Stationery Cardless Flow */}
      <main className="mx-auto flex w-full max-w-sm flex-col items-center py-4 text-center">
        <div className="mb-3">
          <BearDoodle size={58} />
        </div>

        <p className="font-hand text-2xl text-[var(--ink-secondary)] sm:text-3xl">
          Welcome to
        </p>
        <h1 className="font-hand mt-0.5 text-4xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-5xl">
          My Little Daybook
        </h1>
        <p className="font-round mt-2 text-xs font-semibold text-[var(--ink-secondary)] sm:text-sm">
          A Little Journal for Your Everyday Life.
        </p>

        {/* Feedback Banners */}
        {error && (
          <div
            role="alert"
            className="mt-5 w-full rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-xs font-semibold text-rose-700"
          >
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-5 w-full rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left text-xs font-semibold text-emerald-700">
            {notice}
          </div>
        )}

        {/* VIEW 1: Main Login Pill Stack */}
        {view === 'main' && (
          <div className="mt-7 w-full space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleOAuth('google')}
              className="font-round flex w-full items-center justify-center gap-3 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-5 py-3.5 text-sm font-bold text-[var(--ink-primary)] shadow-2xs transition hover:bg-[var(--bg-soft)] active:scale-[0.99] disabled:opacity-60"
            >
              <GoogleIcon />
              <span>Sign in with Google</span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleOAuth('azure')}
              className="font-round flex w-full items-center justify-center gap-3 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-5 py-3.5 text-sm font-bold text-[var(--ink-primary)] shadow-2xs transition hover:bg-[var(--bg-soft)] active:scale-[0.99] disabled:opacity-60"
            >
              <MicrosoftIcon />
              <span>Sign in with Microsoft</span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleOAuth('apple')}
              className="font-round flex w-full items-center justify-center gap-3 rounded-full bg-[#1F1B1D] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#312B2E] active:scale-[0.99] disabled:opacity-60"
            >
              <AppleIcon />
              <span>Sign in with Apple</span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setError(null);
                setNotice(null);
                setView('otp-email');
              }}
              className="font-round flex w-full items-center justify-center gap-3 rounded-full border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] px-5 py-3.5 text-sm font-bold text-[var(--ink-primary)] shadow-2xs transition hover:brightness-98 active:scale-[0.99] disabled:opacity-60"
            >
              <Mail className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>Sign in with one-time code</span>
            </button>

            <div className="pt-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void loginGuest()}
                className="font-round inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-secondary)] underline-offset-4 hover:text-[var(--accent-primary)] hover:underline"
              >
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Coba tanpa login (Mode Lokal/Tamu)</span>
              </button>
            </div>
          </div>
        )}

        {/* VIEW 2: Email Input for 6-digit One-Time Code */}
        {view === 'otp-email' && (
          <form onSubmit={handleSendOtp} className="paper-card mt-6 w-full space-y-4 p-5 text-left sm:p-6">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setNotice(null);
                setView('main');
              }}
              className="font-round inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </button>

            <div>
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                Masuk dengan Kode Sekali Pakai
              </h2>
              <p className="font-round mt-1 text-xs text-[var(--ink-secondary)]">
                Masukkan email Anda (Gmail, Yahoo, Outlook, iCloud, atau lainnya). Kami akan mengirim kode OTP 6 digit yang aman untuk perangkat ini.
              </p>
            </div>

            <div>
              <label
                htmlFor="otp-email-input"
                className="font-round mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]"
              >
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  id="otp-email-input"
                  type="email"
                  required
                  autoFocus
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@contoh.com"
                  className="font-round w-full rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] py-3 pr-4 pl-10 text-sm text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent-primary)]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="font-round w-full rounded-full bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:opacity-95 disabled:opacity-60"
            >
              {submitting ? 'Mengirim kode...' : 'Kirim Kode 6 Digit'}
            </button>
          </form>
        )}

        {/* VIEW 3: 6-Digit Touch-Friendly OTP Verification */}
        {view === 'otp-verify' && (
          <form onSubmit={handleVerifyOtp} className="paper-card mt-6 w-full space-y-4 p-5 text-left sm:p-6">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setNotice(null);
                setView('otp-email');
              }}
              className="font-round inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Ubah alamat email</span>
            </button>

            <div>
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                Masukkan Kode 6 Digit
              </h2>
              <p className="font-round mt-1 text-xs text-[var(--ink-secondary)]">
                Kode berlaku selama <strong>10 menit</strong> dan hanya bisa digunakan sekali.
              </p>
            </div>

            {devCode && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                Mode Lokal (Supabase belum terhubung) — Kode OTP Anda:{' '}
                <span className="font-mono text-sm font-bold tracking-widest">{devCode}</span>
              </div>
            )}

            {/* 6 Large Touch-Friendly Numeric Input Boxes */}
            <div className="grid grid-cols-6 gap-2 py-1">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                  aria-label={`Digit kode ke-${idx + 1}`}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  className="font-round h-13 w-full rounded-2xl border-2 border-[var(--border-paper)] bg-[var(--bg-paper)] text-center text-xl font-bold text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent-primary)] focus:bg-[var(--bg-card)] sm:h-14 sm:text-2xl"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting || otpDigits.join('').length < 6}
              className="font-round w-full rounded-full bg-[var(--accent-primary)] px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
            >
              {submitting ? 'Memverifikasi...' : 'Verifikasi & Masuk'}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="font-round text-[var(--ink-muted)]">
                Tidak menerima kode?
              </span>
              <button
                type="button"
                disabled={resendSeconds > 0 || submitting}
                onClick={() => void handleSendOtp()}
                className="font-round font-bold text-[var(--accent-primary)] hover:underline disabled:cursor-not-allowed disabled:text-[var(--ink-muted)] disabled:no-underline"
              >
                {resendSeconds > 0
                  ? `Kirim ulang kode (${resendSeconds}d)`
                  : 'Kirim ulang kode'}
              </button>
            </div>
          </form>
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="mx-auto w-full max-w-2xl pt-4 text-center">
        <div className="font-round flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-semibold text-[var(--ink-muted)]">
          <button
            type="button"
            onClick={() => setFooterDoc('terms')}
            className="hover:text-[var(--ink-primary)] hover:underline"
          >
            Terms &amp; Conditions
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setFooterDoc('privacy')}
            className="hover:text-[var(--ink-primary)] hover:underline"
          >
            Privacy Policy
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setFooterDoc('cookies')}
            className="hover:text-[var(--ink-primary)] hover:underline"
          >
            Cookie Policy
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setFooterDoc('support')}
            className="hover:text-[var(--ink-primary)] hover:underline"
          >
            Contact Support
          </button>
        </div>
      </footer>

      {/* Help & Login FAQ Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Panduan Login & FAQ"
            className="paper-card w-full max-w-md p-5 sm:p-6"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[var(--accent-primary)]" />
                <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                  Panduan Login &amp; FAQ
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Tutup panduan"
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="font-round space-y-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
              <div>
                <p className="font-bold text-[var(--ink-primary)]">
                  1. Masuk dengan Google, Microsoft, atau Apple
                </p>
                <p>
                  Pilih tombol penyedia akun Anda untuk masuk cepat dan menyinkronkan jurnal di semua perangkat.
                </p>
              </div>
              <div>
                <p className="font-bold text-[var(--ink-primary)]">
                  2. Masuk dengan Kode Sekali Pakai (One-Time Code)
                </p>
                <p>
                  Cocok untuk perangkat atau browser baru. Masukkan email Anda, lalu ketik 6 angka OTP yang dikirim ke kotak masuk (berlaku 10 menit, 1 kali pakai).
                </p>
              </div>
              <div>
                <p className="font-bold text-[var(--ink-primary)]">
                  3. Apakah saya harus login ulang setiap membuka aplikasi?
                </p>
                <p>
                  Tidak. Sesi Anda tetap aktif secara otomatis, dan saat offline Anda tetap bisa membuka serta mengedit planner menggunakan penyimpanan lokal (IndexedDB) hingga Anda menekan tombol Keluar Akun di Pengaturan.
                </p>
              </div>
              <div>
                <p className="font-bold text-[var(--ink-primary)]">
                  4. Mode Lokal / Tamu
                </p>
                <p>
                  Klik &ldquo;Coba tanpa login&rdquo; untuk langsung mencoba seluruh fitur planner di perangkat ini.
                </p>
              </div>
            </div>

            <div className="mt-5 text-right">
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="font-round rounded-full bg-[var(--accent-primary)] px-5 py-2 text-xs font-bold text-white"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Info Modal */}
      {footerDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Informasi Kebijakan"
            className="paper-card w-full max-w-md p-5 sm:p-6"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {footerDoc === 'terms' && 'Terms & Conditions'}
                {footerDoc === 'privacy' && 'Privacy Policy'}
                {footerDoc === 'cookies' && 'Cookie Policy'}
                {footerDoc === 'support' && 'Contact Support'}
              </h2>
              <button
                type="button"
                onClick={() => setFooterDoc(null)}
                aria-label="Tutup"
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="font-round text-xs leading-relaxed text-[var(--ink-secondary)]">
              {footerDoc === 'terms' &&
                'My Little Daybook adalah jurnal pribadi digital untuk membantu merencanakan keseharian Anda. Data yang Anda tulis sepenuhnya milik Anda.'}
              {footerDoc === 'privacy' &&
                'Setiap catatan, target, dan anggaran pribadi Anda dilindungi oleh Row Level Security (RLS) di Supabase serta tersimpan aman di perangkat Anda melalui IndexedDB.'}
              {footerDoc === 'cookies' &&
                'Aplikasi hanya menggunakan penyimpanan lokal esensial untuk menjaga sesi login Anda tetap aktif, menyimpan tema pilihan, dan mendukung mode offline.'}
              {footerDoc === 'support' &&
                'Butuh bantuan? Buka ikon (?) di pojok kanan atas untuk FAQ login, atau ekspor cadangan JSON Anda kapan saja melalui menu Pengaturan.'}
            </p>

            <div className="mt-5 text-right">
              <button
                type="button"
                onClick={() => setFooterDoc(null)}
                className="font-round rounded-full bg-[var(--accent-primary)] px-5 py-2 text-xs font-bold text-white"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
