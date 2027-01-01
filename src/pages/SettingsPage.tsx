import React, { useState } from 'react';
import { Check, Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COUNTRIES, LANGUAGE_OPTIONS, getCountryByName } from '../data/countries';
import { FONT_PAIRINGS } from '../data/themes';
import {
  ALL_MENUS_VISIBLE,
  CORE_ONLY_MENU_VISIBILITY,
  OPTIONAL_MENU_ITEMS,
} from '../data/menuVisibility';
import type { AppLanguage, AvatarId, DateFormat, FirstDayOfWeek, FontSize } from '../types';
import { AvatarDoodle, FlowerDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';
import { ThemePicker } from '../components/ui/ThemePicker';
import { ExportBackupCard } from '../components/settings/ExportBackupCard';

const AVATARS: AvatarId[] = ['bear', 'rabbit', 'cat', 'chick', 'strawberry', 'teacup'];

export const SettingsPage: React.FC = () => {
  const {
    user,
    language,
    t,
    syncState,
    syncNow,
    resolveConflict,
    updateProfile,
    setTheme,
    setDarkMode,
    setFontPairing,
    setFontSize,
    setCardDensity,
    setShowDoodles,
    planner,
    updatePlanner,
    logout,
  } = useApp();
  const isId = language === 'id';

  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  if (!user) return null;

  const countryMeta = getCountryByName(user.country) ?? COUNTRIES[0];

  const handleSaveToast = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleCountryChange = async (countryName: string) => {
    const meta = getCountryByName(countryName);
    if (!meta) return;
    await updateProfile({
      country: countryName,
      region: meta.regions[0] ?? '',
      timezone: meta.defaultTimezone,
      currency: meta.currency,
      language: meta.defaultLanguage,
      dateFormat: meta.defaultDateFormat,
      firstDayOfWeek: meta.defaultFirstDayOfWeek,
    });
    handleSaveToast();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {user.showDoodles &&
            user.theme !== 'minimal-mono' &&
            user.theme !== 'burgundy-rose' &&
            user.theme !== 'cloud-blue' && <FlowerDoodle size={24} />}
          <div>
            <h1 className="font-hand text-3xl font-bold text-[var(--ink-primary)]">
              {t('settings.title')}
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">{t('settings.subtitle')}</p>
          </div>
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <Check className="h-3.5 w-3.5" /> {t('settings.saved')}
          </span>
        )}
      </div>

      {/* Appearance */}
      <StationeryCard>
        <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
          {t('settings.appearance')}
        </h2>
        <ThemePicker
          value={user.theme}
          onChange={(theme) => {
            void setTheme(theme);
            handleSaveToast();
          }}
        />

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
              {t('settings.fontPairing')}
            </label>
            <select
              value={user.fontPairing}
              onChange={(e) => {
                void setFontPairing(e.target.value as typeof user.fontPairing);
                handleSaveToast();
              }}
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
            >
              {FONT_PAIRINGS.map((fp) => (
                <option key={fp.id} value={fp.id}>
                  {fp.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
              {t('settings.fontSize')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['small', 'medium', 'large'] as FontSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    void setFontSize(sz);
                    handleSaveToast();
                  }}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    user.fontSize === sz
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {t(`settings.${sz}`)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
              {t('dashboard.cardDensity')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['cozy', 'compact'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    void setCardDensity(d);
                    handleSaveToast();
                  }}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    user.cardDensity === d
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {t(`dashboard.${d}`)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
              {t('settings.doodleDecor')}
            </label>
            <button
              type="button"
              onClick={() => {
                void setShowDoodles(!user.showDoodles);
                handleSaveToast();
              }}
              className={`w-full rounded-xl border py-2 text-xs font-bold ${
                user.showDoodles
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
              }`}
            >
              {user.showDoodles ? t('settings.visible') : t('settings.hidden')}
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
              {language === 'id' ? 'Mode Gelap / Mode Malam' : 'Dark Mode / Cozy Night'}
            </label>
            <button
              type="button"
              onClick={() => {
                void setDarkMode(!user.darkMode);
                handleSaveToast();
              }}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border py-2 text-xs font-bold transition ${
                user.darkMode
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
              }`}
            >
              {user.darkMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              <span>
                {user.darkMode
                  ? language === 'id'
                    ? 'Mode Malam Aktif'
                    : 'Night Mode On'
                  : language === 'id'
                    ? 'Mode Terang'
                    : 'Light Mode'}
              </span>
            </button>
          </div>
        </div>
      </StationeryCard>

      {/* Profile & Region */}
      <StationeryCard>
        <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
          {t('settings.profileRegion')}
        </h2>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          {AVATARS.map((av) => (
            <button
              key={av}
              type="button"
              onClick={() => {
                void updateProfile({ avatar: av });
                handleSaveToast();
              }}
              className={`rounded-2xl border-2 p-2 transition ${
                user.avatar === av
                  ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)]'
                  : 'border-[var(--border-paper)] bg-[var(--bg-paper)]'
              }`}
            >
              <AvatarDoodle avatar={av} size={34} />
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
              {t('settings.displayName')}
            </label>
            <input
              type="text"
              value={user.displayName}
              onChange={(e) => void updateProfile({ displayName: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
              {t('settings.country')}
            </label>
            <select
              value={user.country}
              onChange={(e) => void handleCountryChange(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
              {t('settings.region')}
            </label>
            <select
              value={user.region}
              onChange={(e) => {
                void updateProfile({ region: e.target.value });
                handleSaveToast();
              }}
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
            >
              {countryMeta.regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
              {t('settings.language')}
            </label>
            <select
              value={language}
              onChange={(e) => {
                void updateProfile({ language: e.target.value as AppLanguage });
                handleSaveToast();
              }}
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{t('settings.languageHint')}</p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
              {t('settings.firstDayAndDate')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={user.firstDayOfWeek}
                onChange={(e) => {
                  void updateProfile({ firstDayOfWeek: e.target.value as FirstDayOfWeek });
                  handleSaveToast();
                }}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs font-semibold text-[var(--ink-primary)]"
              >
                <option value="sunday">{language === 'id' ? 'Minggu' : 'Sunday'}</option>
                <option value="monday">{language === 'id' ? 'Senin' : 'Monday'}</option>
              </select>
              <select
                value={user.dateFormat}
                onChange={(e) => {
                  void updateProfile({ dateFormat: e.target.value as DateFormat });
                  handleSaveToast();
                }}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs font-semibold text-[var(--ink-primary)]"
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
          </div>
        </div>
      </StationeryCard>

      {/* Notifications */}
      <StationeryCard>
        <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
          {t('settings.notifications')}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
              {t('settings.inAppReminders')}
            </label>
            <button
              type="button"
              onClick={() => {
                void updateProfile({
                  notificationsEnabled: user.notificationsEnabled === false ? true : false,
                });
                handleSaveToast();
              }}
              className={`w-full rounded-xl border py-2 text-xs font-bold ${
                user.notificationsEnabled !== false
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
              }`}
            >
              {user.notificationsEnabled !== false ? t('settings.enabled') : t('settings.paused')}
            </button>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
              {t('settings.defaultSnooze')}
            </label>
            <select
              value={user.defaultSnoozeMinutes ?? 10}
              onChange={(e) => {
                void updateProfile({ defaultSnoozeMinutes: Number(e.target.value) });
                handleSaveToast();
              }}
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
            >
              <option value={5}>5 {language === 'id' ? 'menit' : 'min'}</option>
              <option value={10}>10 {language === 'id' ? 'menit' : 'min'}</option>
              <option value={30}>30 {language === 'id' ? 'menit' : 'min'}</option>
              <option value={60}>60 {language === 'id' ? 'menit' : 'min'}</option>
            </select>
          </div>
        </div>
      </StationeryCard>

      {/* Data & Cloud Sync */}
      <StationeryCard>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
              {t('settings.dataSync')}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              IndexedDB ({language === 'id' ? 'Utama Offline' : 'Offline-first'}) ·{' '}
              {syncState.cloudEnabled
                ? 'Supabase Cloud'
                : language === 'id'
                  ? 'Mode Lokal'
                  : 'Local Mode'}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[var(--ink-secondary)]">
              <span className="rounded-full bg-[var(--bg-soft)] px-2.5 py-0.5 capitalize text-[var(--ink-primary)]">
                Status:{' '}
                {syncState.status === 'synced'
                  ? language === 'id'
                    ? 'Tersinkronisasi'
                    : 'Synced'
                  : syncState.status === 'offline'
                    ? 'Offline'
                    : syncState.status === 'syncing'
                      ? language === 'id'
                        ? 'Menyinkronkan'
                        : 'Syncing'
                      : language === 'id'
                        ? 'Gagal Sinkron'
                        : 'Sync Failed'}
              </span>
              <span>
                {language === 'id' ? 'Tertunda' : 'Pending'}: {syncState.pendingCount}
              </span>
              {syncState.lastSyncedAt && (
                <span>
                  · {new Date(syncState.lastSyncedAt).toLocaleTimeString(language === 'id' ? 'id-ID' : undefined)}
                </span>
              )}
            </div>
            {syncState.lastError && (
              <p className="mt-1.5 text-xs font-semibold text-rose-600">
                {language === 'id' ? 'Galat sinkronisasi' : 'Sync error'}: {syncState.lastError}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => void syncNow()}
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
          >
            {t('settings.syncNow')}
          </button>
        </div>

        {syncState.conflict && (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <div className="font-bold">Sync Conflict Detected</div>
            <p className="mt-1">
              Both your local device and the cloud have newer changes. Choose which version to keep:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void resolveConflict('keep_local')}
                className="rounded-xl bg-amber-700 px-3 py-1.5 font-bold text-white"
              >
                Keep Local Changes
              </button>
              <button
                type="button"
                onClick={() => void resolveConflict('use_cloud')}
                className="rounded-xl border border-amber-400 bg-white px-3 py-1.5 font-bold text-amber-900"
              >
                Use Cloud Version
              </button>
            </div>
          </div>
        )}
      </StationeryCard>

      {/* Export & Backup */}
      <ExportBackupCard />

      {/* Menu Visibility ("Tampilkan Menu Sesuai Kebutuhan") */}
      <StationeryCard>
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-round mb-1 text-base font-bold text-[var(--ink-primary)]">
              {isId ? 'Tampilkan Menu Sesuai Kebutuhan' : 'Show Menus You Need'}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              {isId
                ? '6 menu inti (Beranda, Rencana Harian, Kalender, Catatan, Habit Tracker, Pengaturan) selalu aktif. Nyalakan menu lain sesuai kebutuhanmu.'
                : '6 core menus (Home, Daily, Calendar, Notes, Habit Tracker, Settings) always stay visible. Toggle other menus anytime.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() =>
                updatePlanner((prev) => ({
                  ...prev,
                  menuVisibility: { ...CORE_ONLY_MENU_VISIBILITY },
                }))
              }
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
            >
              {isId ? 'Hanya 6 Menu Inti' : '6 Core Menus Only'}
            </button>
            <button
              type="button"
              onClick={() =>
                updatePlanner((prev) => ({
                  ...prev,
                  menuVisibility: { ...ALL_MENUS_VISIBLE },
                }))
              }
              className="rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-[11px] font-bold text-white hover:opacity-95"
            >
              {isId ? 'Tampilkan Semua' : 'Show All'}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {OPTIONAL_MENU_ITEMS.map((item) => {
            const vis = planner.menuVisibility ?? ALL_MENUS_VISIBLE;
            const enabled = vis[item.key] !== false;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() =>
                  updatePlanner((prev) => {
                    const cur = prev.menuVisibility ?? ALL_MENUS_VISIBLE;
                    return {
                      ...prev,
                      menuVisibility: {
                        ...cur,
                        [item.key]: !enabled,
                      },
                    };
                  })
                }
                className="flex min-h-[44px] items-center justify-between gap-2 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-left transition hover:bg-[var(--bg-soft)]/50"
              >
                <span className="text-xs font-bold text-[var(--ink-primary)]">
                  {isId ? item.idLabel : item.enLabel}
                </span>
                <span
                  className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition ${
                    enabled ? 'bg-[var(--accent-primary)] justify-end' : 'bg-[var(--border-paper)] justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white shadow-xs" />
                </span>
              </button>
            );
          })}
        </div>
      </StationeryCard>

      {/* Account */}
      <StationeryCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
              {t('settings.account')}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              {t('settings.signedInAs')} {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmLogoutOpen(true)}
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            {language === 'id' ? 'Keluar Akun' : t('nav.signOut')}
          </button>
        </div>
      </StationeryCard>

      {confirmLogoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={language === 'id' ? 'Konfirmasi Keluar Akun' : 'Confirm Sign Out'}
            className="paper-card w-full max-w-sm p-5"
          >
            <h3 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
              {language === 'id' ? 'Keluar dari Akun?' : 'Sign Out?'}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {language === 'id'
                ? 'Sesi Anda di perangkat ini akan diakhiri. Data lokal Anda tetap tersimpan dengan aman di perangkat.'
                : 'Your session on this device will end. Your local data remains safely stored on this device.'}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmLogoutOpen(false)}
                className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold text-[var(--ink-secondary)]"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmLogoutOpen(false);
                  void logout();
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                {language === 'id' ? 'Ya, Keluar Akun' : 'Yes, Sign Out'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
