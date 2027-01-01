import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  BookOpenText,
  Brain,
  CalendarDays,
  CheckSquare,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  CloudOff,
  Coins,
  Droplets,
  FileText,
  Gift,
  GraduationCap,
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Palette,
  Plane,
  RefreshCw,
  Save,
  Settings,
  Shield,
  ShoppingBasket,
  Sparkles,
  Sprout,
  Store,
  Sun,
  Target,
  Timer,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useCreative } from '../../context/CreativeContext';
import { THEMES } from '../../data/themes';
import type { NavSection } from '../../types';
import { AvatarDoodle, FlowerDoodle, StarDoodle } from '../doodles/DoodleIcons';

interface NavItem {
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
  group: 'main' | 'life';
  adminOnly?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home Dashboard', shortLabel: 'Home', icon: Home, group: 'main' },
  { id: 'calendar', label: 'Calendar', shortLabel: 'Calendar', icon: CalendarDays, group: 'main' },
  { id: 'daily', label: 'Daily Planner', shortLabel: 'Daily', icon: CheckSquare, group: 'main' },
  { id: 'chat', label: 'Chat Planner', shortLabel: 'Chat', icon: MessageCircle, group: 'main' },
  { id: 'notes', label: 'Notes', shortLabel: 'Notes', icon: FileText, group: 'main' },
  { id: 'bookjournal', label: 'Book Journal', shortLabel: 'Book', icon: BookOpenText, group: 'main' },
  { id: 'studentnotes', label: 'Student Notes', shortLabel: 'Study', icon: GraduationCap, group: 'main' },
  { id: 'braindump', label: 'Brain Dump', shortLabel: 'Brain', icon: Brain, group: 'main' },
  { id: 'vision', label: 'Vision Board', shortLabel: 'Vision', icon: LayoutGrid, group: 'main' },
  { id: 'budget', label: 'Budget Tracker', shortLabel: 'Budget', icon: Coins, group: 'main' },
  { id: 'groceries', label: 'Grocery List', shortLabel: 'Groceries', icon: ShoppingBasket, group: 'main' },
  { id: 'goals', label: 'Goals', shortLabel: 'Goals', icon: Target, group: 'life' },
  { id: 'habits', label: 'Habit Tracker', shortLabel: 'Habits', icon: Sparkles, group: 'life' },
  { id: 'meals', label: 'Meal Planner', shortLabel: 'Meals', icon: Utensils, group: 'life' },
  { id: 'recipes', label: 'Recipes', shortLabel: 'Recipes', icon: ChefHat, group: 'life' },
  { id: 'focus', label: 'Focus Timer', shortLabel: 'Focus', icon: Timer, group: 'life' },
  { id: 'travel', label: 'Travel', shortLabel: 'Travel', icon: Plane, group: 'life' },
  { id: 'reading', label: 'Reading List', shortLabel: 'Reading', icon: BookOpen, group: 'life' },
  { id: 'occasions', label: 'Occasions', shortLabel: 'Occasions', icon: Gift, group: 'life' },
  { id: 'cycle', label: 'Cycle Tracker', shortLabel: 'Cycle', icon: Droplets, group: 'life' },
  { id: 'kids', label: 'Kids', shortLabel: 'Kids', icon: Heart, group: 'life' },
  { id: 'business', label: 'Business', shortLabel: 'Biz', icon: Store, group: 'life' },
  { id: 'contentplanner', label: 'Content Planner', shortLabel: 'Content', icon: Clapperboard, group: 'life' },
  { id: 'growth', label: 'Growth Garden', shortLabel: 'Garden', icon: Sprout, group: 'life' },
  { id: 'reminders', label: 'Reminders', shortLabel: 'Reminders', icon: Bell, group: 'life' },
  { id: 'trash', label: 'Trash', shortLabel: 'Trash', icon: Trash2, group: 'life' },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings, group: 'life' },
  { id: 'admin', label: 'Admin', shortLabel: 'Admin', icon: Shield, group: 'life', adminOnly: true },
];

const MOBILE_PRIMARY: NavSection[] = ['dashboard', 'daily', 'calendar', 'habits'];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    isDemoMode,
    isAdmin,
    resetDemoMode,
    exitDemoMode,
    language,
    t,
    planner,
    activeSection,
    setActiveSection,
    syncStatus,
    syncState,
    syncNow,
    setTheme,
    setDarkMode,
    logout,
  } = useApp();
  const {
    autosaveStatus,
    saveCreativeNow,
  } = useCreative();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [themePopoverOpen, setThemePopoverOpen] = useState(false);

  const isNavVisible = (id: NavSection): boolean => {
    const vis = planner.menuVisibility;
    if (!vis) return true;
    if (id === 'studentnotes') return vis.studentnotes !== false;
    if (id === 'kids') return vis.kids !== false;
    if (id === 'business') return vis.business !== false;
    if (id === 'cycle') return vis.cycle !== false;
    if (id === 'travel') return vis.travel !== false;
    if (id === 'vision' || id === 'braindump') return vis.visionBrain !== false;
    if (id === 'bookjournal') return vis.bookjournal !== false;
    if (id === 'chat') return vis.chat !== false;
    if (id === 'budget') return vis.budget !== false;
    if (id === 'groceries') return vis.groceries !== false;
    if (id === 'goals') return vis.goals !== false;
    if (id === 'meals' || id === 'recipes') return vis.mealsRecipes !== false;
    if (id === 'focus') return vis.focus !== false;
    if (id === 'reading') return vis.reading !== false;
    if (id === 'occasions') return vis.occasions !== false;
    if (id === 'contentplanner') return vis.contentplanner !== false;
    if (id === 'growth') return vis.growth !== false;
    if (id === 'reminders') return vis.reminders !== false;
    if (id === 'trash') return vis.trash !== false;
    return true;
  };

  const isMinimalMono = user?.theme === 'minimal-mono';
  const isBurgundyRose = user?.theme === 'burgundy-rose';
  const isCloudBlue = user?.theme === 'cloud-blue';
  const useCleanLucideBrand = isMinimalMono || isBurgundyRose || isCloudBlue;
  const showDoodles = (user?.showDoodles ?? true) && !useCleanLucideBrand;

  const handleNavClick = (section: NavSection) => {
    setActiveSection(section);
    setMoreOpen(false);
  };

  return (
    <div className="stationery-grid-bg flex min-h-screen w-full overflow-x-clip">
      {/* Desktop / Tablet Collapsible Sidebar */}
      <aside
        className={`hidden md:flex md:flex-col md:sticky md:top-0 md:h-screen border-r border-[var(--border-paper)] bg-[var(--bg-sidebar)] transition-all duration-200 shrink-0 ${
          sidebarCollapsed ? 'md:w-20' : 'md:w-76'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 border-b border-dashed border-[var(--border-dashed)] px-4 py-4">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              {user?.avatarPhotoDataUrl ? (
                <img
                  src={user.avatarPhotoDataUrl}
                  alt={user.displayName || 'Profile'}
                  className="h-9 w-9 shrink-0 rounded-xl border border-[var(--border-paper)] object-cover"
                />
              ) : useCleanLucideBrand ? (
                <BookOpen
                  className={`h-6 w-6 shrink-0 ${
                    isBurgundyRose
                      ? 'text-[#7B1E3A]'
                      : isCloudBlue
                        ? 'text-[#4A80A8]'
                        : 'text-[#37352F]'
                  }`}
                  strokeWidth={1.6}
                />
              ) : (
                <AvatarDoodle avatar={user?.avatar ?? 'bear'} size={36} className="shrink-0" />
              )}
              <div className="min-w-0">
                <div className="font-hand font-hand-duotone whitespace-nowrap text-[22px] font-bold leading-none">
                  My Little Daybook
                </div>
                <div className="mt-0.5 truncate text-[11px] text-[var(--ink-secondary)]">
                  {user?.displayName
                    ? language === 'id'
                      ? `Jurnal ${user.displayName}`
                      : `${user.displayName}’s journal`
                    : language === 'id'
                      ? 'Jurnal harian'
                      : 'Everyday journal'}
                </div>
              </div>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="mx-auto">
              {user?.avatarPhotoDataUrl ? (
                <img
                  src={user.avatarPhotoDataUrl}
                  alt={user.displayName || 'Profile'}
                  className="h-9 w-9 rounded-xl border border-[var(--border-paper)] object-cover"
                />
              ) : useCleanLucideBrand ? (
                <BookOpen
                  className={`h-6 w-6 ${
                    isBurgundyRose
                      ? 'text-[#7B1E3A]'
                      : isCloudBlue
                        ? 'text-[#4A80A8]'
                        : 'text-[#37352F]'
                  }`}
                  strokeWidth={1.6}
                />
              ) : (
                <AvatarDoodle avatar={user?.avatar ?? 'bear'} size={36} />
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links (2-column compact grid when expanded) */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-3" aria-label="Main navigation">
          {sidebarCollapsed ? (
            <div className="space-y-1">
              {NAV_ITEMS.filter((item) => (!item.adminOnly || isAdmin) && isNavVisible(item.id)).map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                const label = t(`nav.${item.id}`);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    title={label}
                    className={`flex w-full items-center justify-center rounded-xl px-2 py-2 transition-all ${
                      active
                        ? 'bg-[var(--accent-primary-soft)] text-[var(--ink-primary)] shadow-xs ring-1 ring-[var(--accent-primary)]/40'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-paper)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <Icon
                      className={`h-4.5 w-4.5 shrink-0 ${
                        active ? 'text-[var(--accent-primary)]' : 'text-[var(--ink-muted)]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1.5">
                {NAV_ITEMS.filter(
                  (item) => item.group === 'main' && (!item.adminOnly || isAdmin) && isNavVisible(item.id),
                ).map(
                  (item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;
                    const label = t(`nav.${item.id}`);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        title={label}
                        className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-all ${
                          active
                            ? 'bg-[var(--accent-primary-soft)] text-[var(--ink-primary)] shadow-xs ring-1 ring-[var(--accent-primary)]/40'
                            : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-paper)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[var(--accent-primary)]' : 'text-[var(--ink-muted)]'
                          }`}
                        />
                        <span className="whitespace-normal leading-tight break-words">{label}</span>
                      </button>
                    );
                  },
                )}
              </div>

              <div className="border-t border-dashed border-[var(--border-dashed)] pt-2.5">
                <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-secondary-soft)] px-2.5 py-0.5 font-hand text-base font-bold text-[var(--ink-primary)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--accent-secondary)]" />
                  <span>{language === 'id' ? 'Kehidupanku' : 'My Life'}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {NAV_ITEMS.filter(
                    (item) => item.group === 'life' && (!item.adminOnly || isAdmin) && isNavVisible(item.id),
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;
                    const label = t(`nav.${item.id}`);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        title={label}
                        className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-all ${
                          active
                            ? 'bg-[var(--accent-secondary-soft)] text-[var(--ink-primary)] shadow-xs ring-1 ring-[var(--accent-secondary)]/50'
                            : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-paper)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[var(--accent-secondary)]' : 'text-[var(--ink-muted)]'
                          }`}
                        />
                        <span className="whitespace-normal leading-tight break-words">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-dashed border-[var(--border-dashed)] p-3 space-y-2">
          {!sidebarCollapsed && showDoodles && (
            <div className="flex items-center justify-center gap-2 py-1 opacity-85">
              <FlowerDoodle size={18} />
              <span className="font-hand text-sm text-[var(--ink-secondary)]">
                {t('nav.writeToday')}
              </span>
              <StarDoodle size={16} />
            </div>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            title={t('nav.signOut')}
            className={`flex w-full items-center gap-2.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-2 text-xs font-bold text-[var(--ink-secondary)] transition hover:bg-[var(--bg-soft)] ${
              sidebarCollapsed ? 'justify-center px-2' : ''
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>{t('nav.signOut')}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-6">
        {isDemoMode && (
          <div className="border-b border-dashed border-[var(--border-dashed)] bg-[var(--accent-butter)]/55 px-4 py-2 sm:px-6">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink-primary)]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                <span>
                  {language === 'id'
                    ? 'Mode Demo — Perubahan hanya sementara dan tidak tersimpan ke akun.'
                    : 'Demo Mode — Changes are temporary and not saved to an account.'}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={resetDemoMode}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1 text-[11px] font-bold text-[var(--ink-primary)] shadow-2xs transition hover:bg-[var(--bg-soft)]"
                >
                  <RefreshCw className="h-3 w-3 text-[var(--accent-primary)]" />
                  <span>Reset Demo</span>
                </button>
                <button
                  type="button"
                  onClick={exitDemoMode}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)] px-3 py-1 text-[11px] font-bold text-white shadow-2xs transition hover:opacity-95"
                >
                  <LogOut className="h-3 w-3" />
                  <span>{language === 'id' ? 'Keluar Demo' : 'Exit Demo'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Top Utility Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-t-[3px] border-b border-t-[var(--accent-secondary)] border-b-[var(--border-paper)] bg-[var(--bg-page)]/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="md:hidden shrink-0">
              {useCleanLucideBrand ? (
                <div
                  className={`flex h-[34px] w-[34px] items-center justify-center rounded-md border border-[var(--border-paper)] bg-[var(--bg-card)] ${
                    isBurgundyRose
                      ? 'text-[#7B1E3A]'
                      : isCloudBlue
                        ? 'text-[#4A80A8]'
                        : 'text-[var(--ink-primary)]'
                  }`}
                >
                  <BookOpen size={18} strokeWidth={1.6} />
                </div>
              ) : (
                <AvatarDoodle avatar={user?.avatar ?? 'bear'} size={34} />
              )}
            </div>
            <div className="min-w-0">
              <div className="font-hand truncate text-xl font-bold leading-tight text-[var(--ink-primary)] md:hidden">
                My Little Daybook
              </div>
              <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-[var(--ink-secondary)]">
                <span>{t(`nav.${activeSection}`)}</span>
                {showDoodles && <FlowerDoodle size={16} />}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Autosave Indicator & Manual Save */}
            <button
              type="button"
              onClick={() => void saveCreativeNow()}
              title={t('common.save')}
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
            >
              <Save className="h-3 w-3 text-[var(--accent-primary)]" />
              <span>
                {autosaveStatus === 'saving'
                  ? t('topbar.saving')
                  : autosaveStatus === 'error'
                    ? 'Save Error'
                    : t('topbar.saved')}
              </span>
            </button>

            {/* Sync Status Badge */}
            <button
              type="button"
              onClick={() => void syncNow()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
              title="Local & Cloud Sync Status (click to sync)"
            >
              {syncStatus === 'offline' ? (
                <>
                  <CloudOff className="h-3.5 w-3.5 text-amber-600" />
                  <span>
                    {t('topbar.offline')}
                    {syncState.pendingCount > 0 ? ` (${syncState.pendingCount})` : ''}
                  </span>
                </>
              ) : syncStatus === 'syncing' ? (
                <>
                  <RefreshCw className="h-3 w-3 animate-spin text-[var(--accent-primary)]" />
                  <span>{t('topbar.syncing')}</span>
                </>
              ) : syncStatus === 'sync_failed' ? (
                <>
                  <CloudOff className="h-3.5 w-3.5 text-rose-600" />
                  <span>{t('topbar.syncFailed')}</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-3 w-3 text-emerald-600" />
                  <span>{t('topbar.synced')}</span>
                </>
              )}
            </button>

            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={() => void setDarkMode(!user?.darkMode)}
              aria-label={language === 'id' ? 'Mode Gelap / Mode Malam' : 'Toggle Dark Mode'}
              title={language === 'id' ? 'Mode Gelap / Mode Malam' : 'Toggle Dark Mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-primary)] shadow-2xs transition hover:bg-[var(--bg-soft)]"
            >
              {user?.darkMode ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              )}
            </button>

            {/* Instant Theme Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setThemePopoverOpen((o) => !o)}
                aria-label={t('topbar.theme')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] shadow-2xs transition hover:bg-[var(--bg-soft)]"
              >
                <Palette className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span className="hidden sm:inline">{t('topbar.theme')}</span>
              </button>

              {themePopoverOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setThemePopoverOpen(false)}
                  />
                  <div className="paper-card absolute right-0 z-40 mt-2 w-56 p-2.5">
                    <div className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-wide text-[var(--ink-muted)]">
                      {t('topbar.stationeryTheme')}
                    </div>
                    <div className="space-y-1">
                      {THEMES.map((t) => {
                        const active = user?.theme === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              void setTheme(t.id);
                              setThemePopoverOpen(false);
                            }}
                            className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition ${
                              active
                                ? 'bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                                : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                            }`}
                          >
                            <span
                              className="h-4 w-4 rounded-full border border-black/15 shrink-0"
                              style={{
                                background: `linear-gradient(135deg, ${t.swatches[1]} 50%, ${t.swatches[2]} 50%)`,
                              }}
                            />
                            <span className="truncate">{t.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main id="daybook-export-root" className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[var(--border-paper)] bg-[var(--bg-paper)]/95 px-2 py-1.5 backdrop-blur-md md:hidden"
      >
        {MOBILE_PRIMARY.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`flex min-w-[56px] flex-col items-center justify-center rounded-xl px-2 py-1.5 text-[11px] font-bold transition ${
                active
                  ? 'bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              <Icon
                className={`h-5 w-5 ${
                  active ? 'text-[var(--accent-primary)]' : 'text-[var(--ink-muted)]'
                }`}
              />
              <span className="mt-0.5 truncate max-w-[64px]">{t(`nav.${item.id}`)}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={`flex min-w-[56px] flex-col items-center justify-center rounded-xl px-2 py-1.5 text-[11px] font-bold transition ${
            moreOpen || !MOBILE_PRIMARY.includes(activeSection)
              ? 'bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
              : 'text-[var(--ink-secondary)]'
          }`}
        >
          <Menu className="h-5 w-5 text-[var(--ink-muted)]" />
          <span className="mt-0.5">{t('nav.more')}</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/30 backdrop-blur-xs md:hidden">
          <div className="max-h-[75vh] w-full overflow-y-auto rounded-t-3xl border-t border-[var(--border-paper)] bg-[var(--bg-paper)] p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FlowerDoodle size={20} />
                <span className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                  {t('nav.morePages')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {NAV_ITEMS.filter(
                (i) => !MOBILE_PRIMARY.includes(i.id) && (!i.adminOnly || isAdmin) && isNavVisible(i.id),
              ).map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left text-xs font-bold transition ${
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                    <span className="truncate">{t(`nav.${item.id}`)}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => void logout()}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-soft)] py-2.5 text-xs font-bold text-[var(--ink-secondary)]"
            >
              <LogOut className="h-4 w-4" />
              <span>{t('nav.signOut')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
