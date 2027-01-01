import React, { useEffect, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Sparkles, Timer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StationeryCard } from '../components/ui/StationeryCard';
import { BearMascot } from '../components/doodles/DoodleIcons';

const PRESETS = [15, 25, 45, 60];

export const FocusTimerPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';

  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [completedBanner, setCompletedBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setRunning(false);
          updatePlanner((p) => ({
            ...p,
            focusSessionsCompleted: (p.focusSessionsCompleted ?? 0) + 1,
          }));
          setCompletedBanner(
            isId
              ? 'Sesi fokus selesai! +5 Growth Points ditambahkan ke Taman Tumbuh.'
              : 'Focus session complete! +5 Growth Points added to your Growth Garden.',
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, isId, updatePlanner]);

  if (!user) return null;

  const totalSeconds = minutes * 60;
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const remainingRatio = 1 - progress;
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - remainingRatio);

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');

  const selectPreset = (m: number) => {
    setRunning(false);
    setMinutes(m);
    setSecondsLeft(m * 60);
    setCompletedBanner(null);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(minutes * 60);
    setCompletedBanner(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
            {user.showDoodles ? (
              <BearMascot mood="focus" size={40} />
            ) : (
              <Timer className="h-5 w-5" strokeWidth={1.7} />
            )}
          </div>
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {isId ? 'Fokus' : 'Focus Timer'}
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Timer Pomodoro lembut untuk menemani waktu belajarmu atau bekerja.'
                : 'Gentle Pomodoro timer for calm, focused work or study sessions.'}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1 text-xs font-bold text-[var(--ink-primary)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          <span>
            {planner.focusSessionsCompleted ?? 0}{' '}
            {isId ? 'Sesi Selesai' : 'Sessions Done'}
          </span>
        </span>
      </div>

      {completedBanner && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{completedBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setCompletedBanner(null)}
            className="text-[11px] underline"
          >
            {isId ? 'Tutup' : 'Dismiss'}
          </button>
        </div>
      )}

      <StationeryCard className="mx-auto max-w-xl">
        <div className="flex flex-col items-center py-4 text-center">
          {/* Task Input */}
          <div className="w-full max-w-md">
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
              {isId ? 'Fokus pada tugas apa?' : 'What are you focusing on?'}
            </label>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder={
                isId
                  ? 'Mis. Menyelesaikan catatan kuliah, membaca 1 bab...'
                  : 'e.g. Finish study notes, read 1 chapter...'
              }
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-2.5 text-center text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          {/* Preset Buttons */}
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => selectPreset(m)}
                className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                  minutes === m
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                    : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]'
                }`}
              >
                {m} {isId ? 'Menit' : 'Min'}
              </button>
            ))}
          </div>

          {/* Pastel Progress Ring */}
          <div className="relative my-6 flex items-center justify-center">
            <svg className="h-52 w-52 -rotate-90" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="var(--border-paper)"
                strokeWidth="12"
              />
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-round text-5xl font-extrabold tracking-tight text-[var(--ink-primary)]">
                {minsDisplay}:{secsDisplay}
              </span>
              <span className="mt-1 max-w-[140px] truncate text-xs font-semibold text-[var(--ink-secondary)]">
                {taskTitle.trim() || (running ? (isId ? 'Tetap fokus...' : 'Stay gentle...') : (isId ? 'Siap mulai' : 'Ready'))}
              </span>
            </div>
          </div>

          {/* Linear Progress Bar */}
          <div className="mb-6 h-2 w-full max-w-sm overflow-hidden rounded-full bg-[var(--bg-soft)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-500"
              style={{ width: `${Math.round(remainingRatio * 100)}%` }}
            />
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {!running ? (
              <button
                type="button"
                onClick={() => {
                  if (secondsLeft === 0) setSecondsLeft(minutes * 60);
                  setCompletedBanner(null);
                  setRunning(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:opacity-95"
              >
                <Play className="h-4 w-4" />
                <span>{isId ? 'Mulai' : 'Start'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setRunning(false)}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:opacity-95"
              >
                <Pause className="h-4 w-4" />
                <span>{isId ? 'Jeda' : 'Pause'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] px-5 py-2.5 text-sm font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </StationeryCard>
    </div>
  );
};
