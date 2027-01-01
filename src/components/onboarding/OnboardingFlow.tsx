import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { COUNTRIES, LANGUAGE_OPTIONS, getCountryByName } from '../../data/countries';
import { FONT_PAIRINGS } from '../../data/themes';
import {
  ALL_MENUS_VISIBLE,
  CORE_ONLY_MENU_VISIBILITY,
  OPTIONAL_MENU_ITEMS,
} from '../../data/menuVisibility';
import type {
  AppLanguage,
  AvatarId,
  DateFormat,
  FirstDayOfWeek,
  FontPairingId,
  MenuVisibilityPrefs,
  ThemeId,
} from '../../types';
import { AvatarDoodle, FlowerDoodle } from '../doodles/DoodleIcons';
import { ThemePicker } from '../ui/ThemePicker';

const AVATARS: { id: AvatarId; label: string }[] = [
  { id: 'bear', label: 'Honey Bear' },
  { id: 'rabbit', label: 'Mochi Bunny' },
  { id: 'cat', label: 'Milk Cat' },
  { id: 'chick', label: 'Butter Chick' },
  { id: 'strawberry', label: 'Berry' },
  { id: 'teacup', label: 'Warm Tea' },
];

export const OnboardingFlow: React.FC = () => {
  const { user, updateProfile, updatePlanner, setTheme, setFontPairing } = useApp();
  const [step, setStep] = useState(1);

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [avatar, setAvatar] = useState<AvatarId>(user?.avatar || 'bear');
  const [country, setCountry] = useState(user?.country || 'Indonesia');
  const [region, setRegion] = useState(user?.region || 'DKI Jakarta');
  const [city, setCity] = useState(user?.city || '');
  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Jakarta');
  const [firstDayOfWeek, setFirstDayOfWeek] = useState<FirstDayOfWeek>(
    user?.firstDayOfWeek || 'monday',
  );
  const [dateFormat, setDateFormat] = useState<DateFormat>(user?.dateFormat || 'DD/MM/YYYY');
  const [currency, setCurrency] = useState(user?.currency || 'IDR');
  const [language, setLanguage] = useState<AppLanguage>(user?.language || 'id');
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>(user?.theme || 'pastel-kawaii');
  const [selectedFont, setSelectedFont] = useState<FontPairingId>(
    user?.fontPairing || 'caveat-nunito',
  );
  const [menuVisibility, setMenuVisibility] = useState<MenuVisibilityPrefs>({
    ...CORE_ONLY_MENU_VISIBILITY,
  });

  const isId = language === 'id';
  const countryMeta = getCountryByName(country) ?? COUNTRIES[0];

  const handleCountryChange = (newCountryName: string) => {
    setCountry(newCountryName);
    const meta = getCountryByName(newCountryName);
    if (meta) {
      setRegion(meta.regions[0] ?? '');
      setTimezone(meta.defaultTimezone);
      setDateFormat(meta.defaultDateFormat);
      setFirstDayOfWeek(meta.defaultFirstDayOfWeek);
      setCurrency(meta.currency);
      setLanguage(meta.defaultLanguage);
    }
  };

  const handleThemeSelect = async (theme: ThemeId) => {
    setSelectedTheme(theme);
    await setTheme(theme);
  };

  const handleFontSelect = async (pairing: FontPairingId) => {
    setSelectedFont(pairing);
    await setFontPairing(pairing);
  };

  const handleFinish = async () => {
    updatePlanner((prev) => ({
      ...prev,
      menuVisibility: { ...menuVisibility },
    }));
    await updateProfile({
      displayName: displayName.trim() || 'Friend',
      avatar,
      country,
      region,
      city: city.trim(),
      timezone,
      firstDayOfWeek,
      dateFormat,
      currency,
      language,
      theme: selectedTheme,
      fontPairing: selectedFont,
      onboardingCompleted: true,
    });
  };

  return (
    <div className="stationery-grid-bg flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl">
        <div className="mb-5 text-center">
          <div className="mb-1 flex items-center justify-center gap-2">
            <FlowerDoodle size={24} />
            <span className="font-hand text-3xl font-bold text-[var(--ink-primary)]">
              Personalize Your Daybook
            </span>
            <FlowerDoodle size={24} />
          </div>
          <p className="text-xs text-[var(--ink-secondary)]">
            {isId ? `Langkah ${step} dari 4` : `Step ${step} of 4`}
          </p>
          <div className="mx-auto mt-2.5 flex max-w-xs gap-2">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-2 flex-1 rounded-full transition-all ${
                  s <= step ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-paper)]'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="paper-card washi-tape p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-round text-lg font-bold text-[var(--ink-primary)]">
                  What should we call you?
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Your name and little stationery buddy will greet you every day.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                  Display name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g., Hana, Aiko, Maya..."
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[var(--ink-secondary)]">
                  Choose your journal buddy
                </label>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                  {AVATARS.map((item) => {
                    const active = avatar === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setAvatar(item.id)}
                        className={`flex flex-col items-center rounded-2xl border-2 p-2.5 transition ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)]'
                            : 'border-[var(--border-paper)] bg-[var(--bg-paper)] hover:border-[var(--border-dashed)]'
                        }`}
                      >
                        <AvatarDoodle avatar={item.id} size={40} />
                        <span className="mt-1 text-[11px] font-semibold text-[var(--ink-secondary)]">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-round text-lg font-bold text-[var(--ink-primary)]">
                  Location & Calendar Style
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  We adapt date formats, currency ({currency}), and timezone automatically.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Country
                  </label>
                  <select
                    value={country}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Region / State
                  </label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                  >
                    {countryMeta.regions.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    City (optional)
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Your city"
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Timezone
                  </label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                  >
                    {countryMeta.timezones.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    First day of week
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['sunday', 'monday'] as FirstDayOfWeek[]).map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setFirstDayOfWeek(day)}
                        className={`rounded-xl border px-3 py-2 text-xs font-bold capitalize transition ${
                          firstDayOfWeek === day
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                            : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Date format
                  </label>
                  <select
                    value={dateFormat}
                    onChange={(e) => setDateFormat(e.target.value as DateFormat)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    Journal Language (auto-selected from country)
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                  >
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <option key={lang.id} value={lang.id}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-round text-lg font-bold text-[var(--ink-primary)]">
                  Paper Theme & Handwriting
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Preview themes live — you can switch anytime in Settings.
                </p>
              </div>

              <ThemePicker value={selectedTheme} onChange={(t) => void handleThemeSelect(t)} />

              <div>
                <label className="mb-2 block text-xs font-semibold text-[var(--ink-secondary)]">
                  Font pairing
                </label>
                <div className="space-y-2">
                  {FONT_PAIRINGS.map((fp) => {
                    const active = selectedFont === fp.id;
                    return (
                      <button
                        key={fp.id}
                        type="button"
                        onClick={() => void handleFontSelect(fp.id)}
                        className={`flex w-full items-center justify-between rounded-xl border-2 px-3.5 py-2.5 text-left transition ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)]'
                            : 'border-[var(--border-paper)] bg-[var(--bg-paper)]'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-bold text-[var(--ink-primary)]">{fp.name}</div>
                          <div className="text-xs text-[var(--ink-secondary)]">{fp.description}</div>
                        </div>
                        {active && <Check className="h-4 w-4 text-[var(--accent-primary)]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-round text-lg font-bold text-[var(--ink-primary)]">
                  {isId ? 'Tampilkan Menu Sesuai Kebutuhan' : 'Show Menus You Need'}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                  {isId
                    ? 'Agar tetap rapi, 6 menu inti aktif terlebih dahulu. Kamu bebas menyalakan menu lainnya sekarang atau kapan saja di Pengaturan.'
                    : 'To keep things tidy, 6 core menus start active. Feel free to turn on any extra menus now or anytime in Settings.'}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)]/50 p-3">
                <div className="mb-2 text-[11px] font-bold text-[var(--ink-secondary)]">
                  {isId ? '6 Menu Inti (Selalu Aktif):' : '6 Core Menus (Always Active):'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(isId
                    ? ['Beranda', 'Rencana Harian', 'Kalender', 'Catatan', 'Habit Tracker', 'Pengaturan']
                    : ['Home', 'Daily Planner', 'Calendar', 'Notes', 'Habit Tracker', 'Settings']
                  ).map((lbl) => (
                    <span
                      key={lbl}
                      className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)]"
                    >
                      ✓ {lbl}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Menu Tambahan (Opsional):' : 'Optional Menus:'}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMenuVisibility({ ...CORE_ONLY_MENU_VISIBILITY })}
                    className="rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                  >
                    {isId ? '6 Menu Inti Saja' : '6 Core Only'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMenuVisibility({ ...ALL_MENUS_VISIBLE })}
                    className="rounded-lg bg-[var(--accent-primary)] px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-95"
                  >
                    {isId ? 'Nyalakan Semua' : 'Turn All On'}
                  </button>
                </div>
              </div>

              <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {OPTIONAL_MENU_ITEMS.map((item) => {
                  const enabled = menuVisibility[item.key] !== false;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        setMenuVisibility((prev) => ({
                          ...prev,
                          [item.key]: !enabled,
                        }))
                      }
                      className="flex min-h-[40px] items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-left transition hover:bg-[var(--bg-soft)]/60"
                    >
                      <span className="text-xs font-bold text-[var(--ink-primary)]">
                        {isId ? item.idLabel : item.enLabel}
                      </span>
                      <span
                        className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${
                          enabled ? 'bg-[var(--accent-primary)] justify-end' : 'bg-[var(--border-paper)] justify-start'
                        }`}
                      >
                        <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-dashed border-[var(--border-dashed)] pt-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] px-4 py-2.5 text-xs font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleFinish()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95"
              >
                Open My Daybook
                <Check className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
