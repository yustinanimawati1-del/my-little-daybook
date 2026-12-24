import React, { useState } from 'react';
import { ArrowRight, KeyRound, Mail, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { requestPasswordReset, resetPassword } from '../../services/authService';
import { BearDoodle, FlowerDoodle, NotebookDoodle, TeacupDoodle } from '../doodles/DoodleIcons';

type AuthMode = 'login' | 'signup' | 'forgot' | 'reset';

export const AuthScreen: React.FC = () => {
  const { login, signup, loginDemo } = useApp();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else if (mode === 'signup') {
        await signup(email, password, displayName);
      } else if (mode === 'forgot') {
        await requestPasswordReset(email);
        setNotice('Account verified! You can now set a new password below.');
        setMode('reset');
      } else if (mode === 'reset') {
        await resetPassword(email, newPassword);
        setNotice('Password updated! Please sign in with your new password.');
        setMode('login');
        setPassword('');
        setNewPassword('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stationery-grid-bg flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Stationery Header */}
        <div className="mb-6 text-center">
          <div className="mb-2 flex items-center justify-center gap-2">
            <FlowerDoodle size={26} />
            <BearDoodle size={56} />
            <TeacupDoodle size={34} />
          </div>
          <h1 className="font-hand text-4xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-5xl">
            My Little Daybook
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            A Little Journal for Your Everyday Life
          </p>
        </div>

        {/* Auth Paper Card */}
        <div className="paper-card washi-tape p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-round text-xl font-bold text-[var(--ink-primary)]">
                {mode === 'login' && 'Welcome back'}
                {mode === 'signup' && 'Start your journal'}
                {mode === 'forgot' && 'Forgot password'}
                {mode === 'reset' && 'Reset password'}
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                {mode === 'login' && 'Open your personal daybook and continue where you left off.'}
                {mode === 'signup' && 'Create your cozy corner for routines, goals & notes.'}
                {mode === 'forgot' && 'Enter your account email to reset your password.'}
                {mode === 'reset' && 'Choose a new password for your daybook.'}
              </p>
            </div>
            <NotebookDoodle size={36} className="shrink-0" />
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {notice && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                  Your name (optional)
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g., Hana"
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent-primary)]"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent-primary)]"
                />
              </div>
            </div>

            {(mode === 'login' || mode === 'signup') && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent-primary)]"
                  />
                </div>
              </div>
            )}

            {mode === 'reset' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                  New password
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--ink-primary)] outline-none transition focus:border-[var(--accent-primary)]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Opening...'
                  : mode === 'login'
                    ? 'Open My Daybook'
                    : mode === 'signup'
                      ? 'Create My Daybook'
                      : mode === 'forgot'
                        ? 'Continue'
                        : 'Save New Password'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Secondary Links */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
            {mode === 'login' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setNotice(null);
                    setMode('forgot');
                  }}
                  className="hover:text-[var(--ink-primary)] hover:underline"
                >
                  Forgot password?
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setNotice(null);
                    setMode('signup');
                  }}
                  className="font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  New here? Sign up
                </button>
              </>
            )}

            {mode !== 'login' && (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setNotice(null);
                  setMode('login');
                }}
                className="font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Back to sign in
              </button>
            )}
          </div>

          {/* Quick Demo Journal */}
          <div className="mt-5 border-t border-dashed border-[var(--border-dashed)] pt-4">
            <button
              type="button"
              onClick={() => void loginDemo()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-soft)] px-4 py-2.5 text-xs font-bold text-[var(--ink-primary)] transition hover:bg-[var(--accent-primary-soft)]"
            >
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>Try Demo Journal (Hana’s Daybook)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
