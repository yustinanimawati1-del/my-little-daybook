import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  CloudOff,
  Coins,
  Download,
  Droplets,
  FileText,
  Home,
  LogOut,
  Menu,
  Palette,
  Printer,
  RefreshCw,
  Save,
  Settings,
  ShoppingBasket,
  Sparkles,
  Sprout,
  Target,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useCreative } from '../../context/CreativeContext';
import { THEMES } from '../../data/themes';
import { exportElementAsJpg } from '../../services/exportService';
import type { NavSection } from '../../types';
import { AvatarDoodle, FlowerDoodle, HeartDoodle, StarDoodle } from '../doodles/DoodleIcons';

interface NavItem {
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'daily', label: 'Daily Planner', shortLabel: 'Daily', icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', shortLabel: 'Calendar', icon: CalendarDays },
  { id: 'goals', label: 'Goals', shortLabel: 'Goals', icon: Target },
  { id: 'habits', label: 'Habit Tracker', shortLabel: 'Habits', icon: Sparkles },
  { id: 'meals', label: 'Meal Planner', shortLabel: 'Meals', icon: Utensils },
  { id: 'groceries', label: 'Grocery List', shortLabel: 'Groceries', icon: ShoppingBasket },
  { id: 'budget', label: 'Budget Tracker', shortLabel: 'Budget', icon: Coins },
  { id: 'notes', label: 'Notes', shortLabel: 'Notes', icon: FileText },
  { id: 'reminders', label: 'Reminders', shortLabel: 'Reminders', icon: Bell },
  { id: 'cycle', label: 'Cycle Tracker', shortLabel: 'Cycle', icon: Droplets },
  { id: 'growth', label: 'Growth Garden', shortLabel: 'Garden', icon: Sprout },
  { id: 'trash', label: 'Trash', shortLabel: 'Trash', icon: Trash2 },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

const MOBILE_PRIMARY: NavSection[] = ['dashboard', 'daily', 'calendar', 'habits'];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    isDemoMode,
    resetDemoMode,
    exitDemoMode,
    language,
    t,
    activeSection,
    setActiveSection,
    syncStatus,
    syncState,
    syncNow,
    setTheme,
    logout,
  } = useApp();
  const {
    autosaveStatus,
    saveCreativeNow,
  } = useCreative();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [themePopoverOpen, setThemePopoverOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const handleQuickJpgExport = async () => {
    const el = document.getElementById('daybook-export-root');
    if (!el) return;
    await exportElementAsJpg(el, `daybook-${activeSection}-${new Date().toISOString().slice(0, 10)}.jpg`);
    setExportMenuOpen(false);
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
          sidebarCollapsed ? 'md:w-20' : 'md:w-68'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 border-b border-dashed border-[var(--border-dashed)] px-4 py-4">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              {useCleanLucideBrand ? (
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
                <div className="font-hand whitespace-nowrap text-[22px] font-bold leading-none text-[var(--ink-primary)]">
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
              {useCleanLucideBrand ? (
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

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            const label = t(`nav.${item.id}`);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={sidebarCollapsed ? label : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all ${
                  active
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--ink-primary)] shadow-xs ring-1 ring-[var(--accent-primary)]/40'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-paper)] hover:text-[var(--ink-primary)]'
                } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    active ? 'text-[var(--accent-primary)]' : 'text-[var(--ink-muted)]'
                  }`}
                />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
                {!sidebarCollapsed && active && showDoodles && (
                  <HeartDoodle size={14} className="ml-auto shrink-0" />
                )}
              </button>
            );
          })}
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
                  Mode Demo — Perubahan hanya sementara dan tidak tersimpan ke akun.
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
                  <span>Keluar Demo</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Top Utility Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[var(--border-paper)] bg-[var(--bg-page)]/90 px-4 py-3 backdrop-blur-md sm:px-6">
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

            {/* Quick Export / Print */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setExportMenuOpen((o) => !o)}
                aria-label="Export or print page"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink-primary)] shadow-2xs transition hover:bg-[var(--bg-soft)]"
              >
                <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span className="hidden sm:inline">{t('topbar.export')}</span>
              </button>

              {exportMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setExportMenuOpen(false)}
                  />
                  <div className="paper-card absolute right-0 z-40 mt-2 w-48 p-2">
                    <button
                      type="button"
                      onClick={() => void handleQuickJpgExport()}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                    >
                      <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                      <span>{t('topbar.saveJpg')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        window.print();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                    >
                      <Printer className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                      <span>{t('topbar.printPage')}</span>
                    </button>
                  </div>
                </>
              )}
            </div>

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
                              className="h-4 w-4 rounded-full border border-black/10 shrink-0"
                              style={{ backgroundColor: t.swatches[1] }}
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
          <div className="w-full rounded-t-3xl border-t border-[var(--border-paper)] bg-[var(--bg-paper)] p-5 shadow-xl">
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
              {NAV_ITEMS.filter((i) => !MOBILE_PRIMARY.includes(i.id)).map((item) => {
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
