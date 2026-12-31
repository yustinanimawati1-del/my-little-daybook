import React, { useMemo, useState } from 'react';
import {
  BellRing,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Copy,
  ExternalLink,
  Kanban,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  ContentChecklist,
  ContentPlatform,
  ContentPost,
  ContentStatus,
  ContentVibe,
} from '../types';
import { StationeryCard } from '../components/ui/StationeryCard';
import { toLocalDateKey } from '../utils/dateUtils';

const PLATFORMS: ContentPlatform[] = [
  'Threads',
  'Instagram',
  'Facebook',
  'TikTok',
  'YouTube',
  'Pinterest',
  'Etsy',
];

const STATUSES: { id: ContentStatus; en: string; idLabel: string; color: string }[] = [
  { id: 'idea', en: 'Idea', idLabel: 'Ide', color: '#FBE6A2' },
  { id: 'drafting', en: 'Drafting', idLabel: 'Draft', color: '#CFE7F8' },
  { id: 'ready', en: 'Ready', idLabel: 'Siap', color: '#BFE3D8' },
  { id: 'posted', en: 'Posted', idLabel: 'Tayang', color: '#F7B7C8' },
];

const VIBES: ContentVibe[] = [
  'Cozy Tip',
  'Educational',
  'Promo',
  'BTS',
  'Storytime',
];

const PLATFORM_COLORS: Record<ContentPlatform, string> = {
  Threads: '#E9E9E7',
  Instagram: '#FDE8EE',
  Facebook: '#DCEBFF',
  TikTok: '#E6F1FA',
  YouTube: '#FFE8E6',
  Pinterest: '#FCE4EC',
  Etsy: '#FFEFE2',
};

const QUICK_LINKS: { name: string; url: string }[] = [
  { name: 'Instagram', url: 'https://www.instagram.com/' },
  { name: 'Facebook', url: 'https://www.facebook.com/' },
  { name: 'Threads', url: 'https://www.threads.net/' },
  { name: 'TikTok', url: 'https://www.tiktok.com/' },
  { name: 'Pinterest', url: 'https://www.pinterest.com/' },
  { name: 'YouTube', url: 'https://studio.youtube.com/' },
];

export const ContentPlannerPage: React.FC = () => {
  const { user, language, locale, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const posts = planner.contentPosts ?? [];
  const todayKey = toLocalDateKey(new Date());

  const [viewMode, setViewMode] = useState<'board' | 'calendar'>('board');
  const [platformFilter, setPlatformFilter] = useState<'All' | ContentPlatform>('All');
  const [calCursor, setCalCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  // Detail / Create Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<ContentStatus>('idea');
  const [platform, setPlatform] = useState<ContentPlatform>('Instagram');
  const [vibe, setVibe] = useState<ContentVibe>('Cozy Tip');
  const [scheduledDate, setScheduledDate] = useState(todayKey);
  const [hook, setHook] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [notes, setNotes] = useState('');
  const [checklist, setChecklist] = useState<ContentChecklist>({
    hook: false,
    visual: false,
    caption: false,
    posted: false,
  });
  const [copiedToast, setCopiedToast] = useState(false);

  const readyTodayCount = useMemo(
    () =>
      posts.filter((p) => p.status === 'ready' && p.scheduledDate === todayKey).length,
    [posts, todayKey],
  );

  const filteredPosts = useMemo(() => {
    if (platformFilter === 'All') return posts;
    return posts.filter((p) => p.platform === platformFilter);
  }, [posts, platformFilter]);

  if (!user) return null;

  const openNewModal = (targetDate = todayKey, initialStatus: ContentStatus = 'idea') => {
    setEditingId(null);
    setTitle('');
    setStatus(initialStatus);
    setPlatform(platformFilter === 'All' ? 'Instagram' : platformFilter);
    setVibe('Cozy Tip');
    setScheduledDate(targetDate);
    setHook('');
    setCaption('');
    setHashtags('');
    setNotes('');
    setChecklist({
      hook: false,
      visual: false,
      caption: false,
      posted: initialStatus === 'posted',
    });
    setModalOpen(true);
  };

  const openEditModal = (post: ContentPost) => {
    setEditingId(post.id);
    setTitle(post.title);
    setStatus(post.status);
    setPlatform(post.platform);
    setVibe(post.vibe);
    setScheduledDate(post.scheduledDate);
    setHook(post.hook);
    setCaption(post.caption);
    setHashtags(post.hashtags);
    setNotes(post.notes);
    setChecklist(post.checklist);
    setModalOpen(true);
  };

  const handleSavePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload: ContentPost = {
      id: editingId ?? `cp-${Date.now()}`,
      title: title.trim(),
      status,
      platform,
      vibe,
      scheduledDate,
      hook: hook.trim(),
      caption: caption.trim(),
      hashtags: hashtags.trim(),
      notes: notes.trim(),
      checklist,
      createdAt:
        editingId
          ? posts.find((p) => p.id === editingId)?.createdAt ?? new Date().toISOString()
          : new Date().toISOString(),
    };

    updatePlanner((prev) => {
      const cur = prev.contentPosts ?? [];
      return {
        ...prev,
        contentPosts: editingId
          ? cur.map((p) => (p.id === editingId ? payload : p))
          : [payload, ...cur],
      };
    });
    setModalOpen(false);
  };

  const handleDeletePost = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      contentPosts: (prev.contentPosts ?? []).filter((p) => p.id !== id),
    }));
    setModalOpen(false);
  };

  const handleCopyCaption = async () => {
    const combined = [caption.trim(), hashtags.trim()].filter(Boolean).join('\n\n');
    if (!combined) return;
    try {
      await navigator.clipboard.writeText(combined);
      setCopiedToast(true);
      window.setTimeout(() => setCopiedToast(false), 2200);
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = combined;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedToast(true);
      window.setTimeout(() => setCopiedToast(false), 2200);
    }
  };

  const getProgress = (c: ContentChecklist) => {
    const done = [c.hook, c.visual, c.caption, c.posted].filter(Boolean).length;
    return { done, pct: Math.round((done / 4) * 100) };
  };

  // Calendar View helpers
  const firstDayOfMonth = new Date(calCursor.year, calCursor.month, 1).getDay();
  const daysInMonth = new Date(calCursor.year, calCursor.month + 1, 0).getDate();
  const startOffset =
    user.firstDayOfWeek === 'monday' ? (firstDayOfMonth + 6) % 7 : firstDayOfMonth;
  const weekdayHeaders = Array.from({ length: 7 }, (_, i) => {
    const base = new Date(2024, 0, user.firstDayOfWeek === 'monday' ? 1 + i : i);
    return base.toLocaleDateString(locale, { weekday: 'short' });
  });
  const monthLabel = new Date(calCursor.year, calCursor.month, 1).toLocaleDateString(
    locale,
    { month: 'long', year: 'numeric' },
  );

  const stepMonth = (dir: -1 | 1) => {
    setCalCursor((prev) => {
      const d = new Date(prev.year, prev.month + dir, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  return (
    <div className="collage-grid-paper space-y-5 rounded-3xl border border-[var(--border-paper)]/70 p-3 sm:p-5">
      {/* Header */}
      <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/95 p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
              <Clapperboard className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div>
              <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
                Content Planner
              </h1>
              <p className="mt-1 flex items-center gap-1 text-xs text-[var(--ink-secondary)]">
                <Sparkles className="h-3 w-3 text-[var(--accent-secondary)]" />
                <span>Cozy Creator Studio</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Board / Calendar Switcher */}
            <div className="inline-flex rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] p-1">
              <button
                type="button"
                onClick={() => setViewMode('board')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition ${
                  viewMode === 'board'
                    ? 'bg-[var(--accent-primary)] text-white shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Kanban className="h-3.5 w-3.5" />
                <span>{isId ? 'Papan' : 'Board'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition ${
                  viewMode === 'calendar'
                    ? 'bg-[var(--accent-primary)] text-white shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                <span>{isId ? 'Kalender' : 'Calendar'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => openNewModal()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 text-xs font-bold text-white shadow-xs hover:opacity-95"
            >
              <Plus className="h-4 w-4" />
              <span>{isId ? 'Konten Baru' : 'New Content'}</span>
            </button>
          </div>
        </div>

        {/* Platform Filter Pills */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {(['All', ...PLATFORMS] as const).map((plat) => {
            const active = platformFilter === plat;
            return (
              <button
                key={plat}
                type="button"
                onClick={() => setPlatformFilter(plat)}
                className={`min-h-[36px] shrink-0 rounded-full px-3.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[var(--accent-secondary)] text-white shadow-2xs'
                    : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                }`}
              >
                {plat === 'All' ? (isId ? 'Semua' : 'All') : plat}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Daily Ready Reminder Banner */}
      {readyTodayCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--accent-secondary)]/50 bg-[var(--accent-secondary-soft)] px-4 py-3 shadow-2xs">
          <div className="flex items-center gap-2.5 text-xs font-bold text-[var(--ink-primary)] sm:text-sm">
            <BellRing className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
            <span>
              {isId
                ? `Waktunya Posting! Kamu punya ${readyTodayCount} konten siap dibagikan hari ini.`
                : `Posting Time! You have ${readyTodayCount} post(s) ready to share today.`}
            </span>
          </div>
          <span className="rounded-full bg-[var(--bg-card)]/90 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-secondary)]">
            {todayKey}
          </span>
        </div>
      )}

      {/* 2. BOARD VIEW (Kanban 4 Columns) */}
      {viewMode === 'board' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STATUSES.map((col) => {
            const colPosts = filteredPosts.filter((p) => p.status === col.id);
            return (
              <div
                key={col.id}
                className="flex flex-col rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/95 p-3 shadow-xs"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: col.color }}
                    />
                    <h2 className="font-round text-sm font-bold text-[var(--ink-primary)]">
                      {isId ? col.idLabel : col.en}
                    </h2>
                    <span className="rounded-full bg-[var(--bg-paper)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-muted)]">
                      {colPosts.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openNewModal(todayKey, col.id)}
                    aria-label={`Add to ${col.en}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {colPosts.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-4 text-center text-xs text-[var(--ink-muted)]">
                    {isId ? 'Belum ada konten' : 'No posts yet'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {colPosts.map((post) => {
                      const prog = getProgress(post.checklist);
                      return (
                        <button
                          key={post.id}
                          type="button"
                          onClick={() => openEditModal(post)}
                          className="w-full rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3 text-left transition hover:border-[var(--accent-primary)] hover:shadow-xs"
                        >
                          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                            <span
                              className="rounded-full px-2 py-0.5 text-[10px] font-bold text-[#3A2E32]"
                              style={{ backgroundColor: PLATFORM_COLORS[post.platform] }}
                            >
                              {post.platform}
                            </span>
                            <span className="rounded-full bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-primary)]">
                              {post.vibe}
                            </span>
                          </div>

                          <h3 className="text-sm font-bold leading-snug text-[var(--ink-primary)]">
                            {post.title}
                          </h3>

                          <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                            <span>{post.scheduledDate}</span>
                            <span className="font-bold text-[var(--ink-secondary)]">
                              {prog.done}/4
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-card)]">
                            <div
                              className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
                              style={{ width: `${prog.pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 3. CALENDAR VIEW */}
      {viewMode === 'calendar' && (
        <StationeryCard className="bg-[var(--bg-card)]/95">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
              {monthLabel}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepMonth(-1)}
                aria-label="Previous month"
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 text-[var(--ink-secondary)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  setCalCursor({ year: d.getFullYear(), month: d.getMonth() });
                }}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)]"
              >
                {isId ? 'Hari Ini' : 'Today'}
              </button>
              <button
                type="button"
                onClick={() => stepMonth(1)}
                aria-label="Next month"
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 text-[var(--ink-secondary)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-[var(--ink-muted)]">
            {weekdayHeaders.map((h) => (
              <div key={h} className="py-1">
                {h}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: startOffset }).map((_, i) => (
              <div
                key={`pad-${i}`}
                className="min-h-[78px] rounded-xl bg-[var(--bg-page)]/45 sm:min-h-[96px]"
              />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dKey = `${calCursor.year}-${String(calCursor.month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const dayPosts = filteredPosts.filter((p) => p.scheduledDate === dKey);
              const isToday = dKey === todayKey;

              return (
                <div
                  key={dKey}
                  onClick={() => openNewModal(dKey)}
                  className={`flex min-h-[78px] cursor-pointer flex-col rounded-xl border p-1.5 transition sm:min-h-[96px] ${
                    isToday
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)]/70'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper)] hover:bg-[var(--bg-soft)]/40'
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                      isToday
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    {dayNum}
                  </span>

                  <div className="mt-1 space-y-0.5">
                    {dayPosts.slice(0, 2).map((dp) => (
                      <button
                        key={dp.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(dp);
                        }}
                        className="block w-full truncate rounded px-1.5 py-0.5 text-left text-[10px] font-bold text-[#3A2E32]"
                        style={{ backgroundColor: PLATFORM_COLORS[dp.platform] }}
                        title={`${dp.platform}: ${dp.title}`}
                      >
                        {dp.title}
                      </button>
                    ))}
                    {dayPosts.length > 2 && (
                      <p className="text-[10px] font-bold text-[var(--ink-muted)]">
                        +{dayPosts.length - 2}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </StationeryCard>
      )}

      {/* Detail / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="paper-card max-h-[90vh] w-full max-w-xl overflow-y-auto p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {editingId
                  ? isId
                    ? 'Edit Konten'
                    : 'Edit Content'
                  : isId
                    ? 'Buat Konten Baru'
                    : 'New Content Post'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSavePost} className="space-y-3.5">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isId ? 'Judul konten...' : 'Content title...'}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm font-bold text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
              />

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ContentStatus)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs font-semibold"
                  >
                    {STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {isId ? s.idLabel : s.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Platform
                  </label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as ContentPlatform)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs font-semibold"
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    Vibe
                  </label>
                  <select
                    value={vibe}
                    onChange={(e) => setVibe(e.target.value as ContentVibe)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs font-semibold"
                  >
                    {VIBES.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {isId ? 'Tanggal' : 'Date'}
                  </label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs"
                  />
                </div>
              </div>

              {/* 4-Step Checklist */}
              <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                  {isId ? 'Checklist 4 Langkah' : '4-Step Checklist'}
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(
                    [
                      { key: 'hook', label: 'Hook' },
                      { key: 'visual', label: 'Visual/Canva' },
                      { key: 'caption', label: 'Caption' },
                      { key: 'posted', label: 'Posted' },
                    ] as const
                  ).map((step) => {
                    const checked = checklist[step.key];
                    return (
                      <button
                        key={step.key}
                        type="button"
                        onClick={() =>
                          setChecklist((prev) => ({ ...prev, [step.key]: !checked }))
                        }
                        className={`flex min-h-[38px] items-center gap-2 rounded-xl border px-2.5 text-xs font-bold transition ${
                          checked
                            ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--ink-primary)]'
                            : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                              : 'border-[var(--border-paper)]'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        <span className="truncate">{step.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  Hook
                </label>
                <input
                  type="text"
                  value={hook}
                  onChange={(e) => setHook(e.target.value)}
                  placeholder={isId ? 'Kalimat pembuka yang menarik...' : 'Attention-grabbing hook...'}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[11px] font-bold text-[var(--ink-secondary)]">
                    Caption & Hashtags
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleCopyCaption()}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent-primary)] hover:bg-[var(--bg-soft)]"
                  >
                    {copiedToast ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        <span className="text-emerald-700">
                          {isId ? 'Disalin!' : 'Copied!'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>{isId ? 'Salin Caption & Hashtag' : 'Copy Caption & Hashtags'}</span>
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder={isId ? 'Tulis caption lengkap...' : 'Full caption...'}
                  className="mb-2 w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs text-[var(--ink-primary)] outline-none"
                />
                <input
                  type="text"
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                  placeholder="#cozyplanner #stationery..."
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Catatan / Naskah' : 'Notes / Script'}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={isId ? 'Ide visual, audio, atau poin script...' : 'Visual ideas or script notes...'}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs text-[var(--ink-primary)] outline-none"
                />
              </div>

              {/* Quick-Open External Links */}
              <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3">
                <p className="mb-2 text-[11px] font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Buka Platform untuk Posting:' : 'Quick Open to Post:'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_LINKS.map((lnk) => (
                    <a
                      key={lnk.name}
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                    >
                      <span>{lnk.name}</span>
                      <ExternalLink className="h-3 w-3 text-[var(--accent-primary)]" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                {editingId ? (
                  <button
                    type="button"
                    onClick={() => handleDeletePost(editingId)}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--border-paper)] px-3 text-xs font-bold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{isId ? 'Hapus' : 'Delete'}</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="min-h-[40px] rounded-xl border border-[var(--border-paper)] px-4 text-xs font-bold text-[var(--ink-secondary)]"
                  >
                    {isId ? 'Batal' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white shadow-xs"
                  >
                    {isId ? 'Simpan Konten' : 'Save Post'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
