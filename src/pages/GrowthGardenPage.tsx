import React, { useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  Check,
  Download,
  Flower2,
  Lock,
  Palette,
  Settings,
  Sparkles,
  Sprout,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useGrowth } from '../context/GrowthContext';
import {
  GARDEN_DECORATIONS,
  GARDEN_LEVELS,
  GARDEN_THEMES,
  getDecorText,
  getLevelName,
  getLevelName as getLevelLabel,
  getLevelRewardText,
  getLevelForPoints,
  getPlantText,
  getRarityLabel,
  getThemeText,
  PLANT_SPECIES,
} from '../data/growthCatalog';
import type { GrowthSubTab, PlantRarity } from '../types/growth';
import { DecorationIllustration } from '../components/growth/DecorationIllustration';
import { GrowthGardenCanvas } from '../components/growth/GrowthGardenCanvas';
import { PlantIllustration } from '../components/growth/PlantIllustration';
import { PlantSeedModal } from '../components/growth/PlantSeedModal';
import { StationeryCard } from '../components/ui/StationeryCard';

const RARITY_BADGE: Record<PlantRarity, string> = {
  common: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rare: 'bg-sky-50 text-sky-700 border-sky-200',
  epic: 'bg-violet-50 text-violet-700 border-violet-200',
  legendary: 'bg-amber-50 text-amber-700 border-amber-200',
};

export const GrowthGardenPage: React.FC = () => {
  const { language, t } = useApp();
  const {
    garden,
    restPausedDays,
    toasts,
    dismissToast,
    bloomCelebration,
    clearBloomCelebration,
    levelUpCelebration,
    clearLevelUpCelebration,
    placeDecoration,
    removeDecoration,
    updateGardenSettings,
    exportGardenBackup,
    importGardenBackup,
  } = useGrowth();

  const [subTab, setSubTab] = useState<GrowthSubTab>('garden');
  const [plantModalOpen, setPlantModalOpen] = useState(false);
  const [rarityFilter, setRarityFilter] = useState<'all' | PlantRarity>('all');
  const [selectedSlotForDecorTab, setSelectedSlotForDecorTab] = useState<number>(0);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const levelMeta = getLevelForPoints(garden.growthPoints);
  const nextLevelMeta = GARDEN_LEVELS.find((l) => l.level === levelMeta.level + 1) ?? null;
  const levelProgressPct = nextLevelMeta
    ? Math.min(
        100,
        Math.round(
          ((garden.growthPoints - levelMeta.minPoints) /
            Math.max(1, nextLevelMeta.minPoints - levelMeta.minPoints)) *
            100,
        ),
      )
    : 100;

  const bloomingCount = garden.plants.filter((p) => p.stage === 5).length;

  const subTabs: { id: GrowthSubTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'garden', label: language === 'id' ? 'Tamanku' : 'My Garden', icon: Sprout },
    { id: 'collection', label: language === 'id' ? 'Koleksi Tanaman' : 'Plant Collection', icon: Flower2 },
    { id: 'decorations', label: language === 'id' ? 'Dekorasi Taman' : 'Garden Decorations', icon: Palette },
    { id: 'rewards', label: language === 'id' ? 'Hadiah Taman' : 'Garden Rewards', icon: Award },
    { id: 'progress', label: language === 'id' ? 'Progres Taman' : 'Garden Progress', icon: BarChart3 },
    { id: 'settings', label: language === 'id' ? 'Pengaturan Taman' : 'Garden Settings', icon: Settings },
  ];

  const handleExportGarden = () => {
    const json = exportGardenBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `growth-garden-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice(language === 'id' ? 'Cadangan taman berhasil diekspor!' : 'Garden backup exported!');
    setTimeout(() => setBackupNotice(null), 2500);
  };

  const handleImportGarden = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importGardenBackup(text);
    setBackupNotice(
      res.ok
        ? language === 'id'
          ? 'Data taman berhasil dipulihkan!'
          : 'Garden data restored!'
        : res.error || 'Import failed',
    );
    setTimeout(() => setBackupNotice(null), 3000);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const weeklyEntries = Object.entries(garden.weeklyPoints).slice(-6);
  const monthlyEntries = Object.entries(garden.monthlyPoints).slice(-6);

  return (
    <div className="space-y-5">
      {/* Floating Growth Toasts */}
      {toasts.length > 0 && (
        <div className="fixed right-4 bottom-24 z-50 flex flex-col gap-2 md:bottom-6">
          {toasts.map((toast) => (
            <button
              key={toast.id}
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-white/95 px-4 py-2.5 text-xs font-bold text-emerald-800 shadow-lg backdrop-blur-xs"
              style={{ animation: 'garden-pop 0.25s ease-out' }}
            >
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>{toast.message}</span>
            </button>
          ))}
        </div>
      )}

      {/* Top Garden Overview Header */}
      <div className="paper-card p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Sprout className="h-6 w-6 text-emerald-600" />
              <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
                {garden.gardenName === 'My Cozy Garden' && language === 'id'
                  ? 'Taman Hangatku'
                  : garden.gardenName}
              </h1>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                Lv. {levelMeta.level} · {getLevelLabel(levelMeta, language)}
              </span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {t('growth.subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPlantModalOpen(true)}
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white shadow-xs hover:opacity-95 sm:self-center"
          >
            <Sprout className="h-4 w-4" /> {language === 'id' ? 'Tanam Benih' : 'Plant Seed'}
          </button>
        </div>

        {/* Garden Stats Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-paper)]">
            <div className="text-[10px] font-bold uppercase text-[var(--ink-muted)]">
              {language === 'id' ? 'Poin Tumbuh' : 'Growth Points'}
            </div>
            <div className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
              {garden.growthPoints} GP
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-paper)]">
            <div className="text-[10px] font-bold uppercase text-[var(--ink-muted)]">
              {language === 'id' ? 'Total Tanaman' : 'Total Plants'}
            </div>
            <div className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
              {garden.plants.length}
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-paper)]">
            <div className="text-[10px] font-bold uppercase text-[var(--ink-muted)]">
              {language === 'id' ? 'Bunga Mekar' : 'Blooming'}
            </div>
            <div className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
              {bloomingCount}
            </div>
          </div>
          <div className="col-span-2 rounded-2xl bg-[var(--bg-paper)] p-3 border border-[var(--border-paper)]">
            <div className="flex items-center justify-between text-[10px] font-bold text-[var(--ink-secondary)]">
              <span>
                {nextLevelMeta
                  ? `${language === 'id' ? 'Hadiah Berikutnya' : 'Next Reward'}: ${getLevelRewardText(nextLevelMeta, language)}`
                  : language === 'id'
                    ? 'Level Maksimum Tercapai!'
                    : 'Max Level Reached!'}
              </span>
              <span>{levelProgressPct}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-soft)]">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${levelProgressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Submenu Navigation */}
      <div className="flex flex-wrap gap-1.5">
        {subTabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBMENU 1: MY GARDEN */}
      {subTab === 'garden' && (
        <div className="space-y-4">
          {restPausedDays >= 2 && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-900 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-200">
              <Sprout className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                {language === 'id'
                  ? `Kamu beristirahat ${restPausedDays} hari — tanaman dan poinmu hanya dijeda sementara dan tetap aman. Istirahat itu juga bagian dari tumbuh.`
                  : `You rested for ${restPausedDays} days — your plants and points gently paused and stayed safe. Rest is also part of growing.`}
              </span>
            </div>
          )}
          <GrowthGardenCanvas onOpenPlantModal={() => setPlantModalOpen(true)} />
          <StationeryCard className="bg-[var(--bg-soft)]/55">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
              <span>
                {language === 'id'
                  ? 'Hari yang terlewat hanya menjeda pertumbuhan — tanaman tidak pernah layu atau reset ke nol.'
                  : 'Missed days only pause growth — your plants never wither or reset to zero.'}
              </span>
              <span className="font-bold text-[var(--ink-primary)]">
                {language === 'id' ? 'Istirahat itu juga bagian dari tumbuh.' : 'Rest is also part of growing.'}
              </span>
            </div>
          </StationeryCard>
        </div>
      )}

      {/* SUBMENU 2: PLANT COLLECTION */}
      {subTab === 'collection' && (
        <StationeryCard>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                {language === 'id' ? 'Koleksi Tanaman' : 'Plant Collection'} ({garden.unlockedSpecies.length}/{PLANT_SPECIES.length})
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                {language === 'id'
                  ? 'Buka tanaman spesial dengan menjaga konsistensi & menyelesaikan target.'
                  : 'Unlock special botanical friends through gentle consistency & milestones.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'common', 'rare', 'epic', 'legendary'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRarityFilter(r)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-bold capitalize ${
                    rarityFilter === r
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {getRarityLabel(r, language)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PLANT_SPECIES.filter((sp) => rarityFilter === 'all' || sp.rarity === rarityFilter).map(
              (rawSp) => {
                const sp = getPlantText(rawSp, language);
                const unlocked = garden.unlockedSpecies.includes(sp.id);
                return (
                  <div
                    key={sp.id}
                    className={`flex items-center gap-3 rounded-2xl border p-3.5 ${
                      unlocked
                        ? 'border-[var(--border-paper)] bg-[var(--bg-paper)]'
                        : 'border-dashed border-[var(--border-paper)] bg-[var(--bg-paper)]/60 opacity-80'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <PlantIllustration
                        speciesId={sp.id}
                        stage={5}
                        size={74}
                        locked={!unlocked}
                        animated={false}
                      />
                      {!unlocked && (
                        <span className="absolute right-1 bottom-1 rounded-full bg-white/90 p-1 shadow-2xs">
                          <Lock className="h-3.5 w-3.5 text-[#7A6B6E]" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-bold text-[var(--ink-primary)]">
                          {sp.name}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold capitalize ${RARITY_BADGE[sp.rarity]}`}
                        >
                          {getRarityLabel(sp.rarity, language)}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">
                        {sp.description}
                      </p>
                      <div className="mt-1.5 text-[10px] font-bold text-[var(--accent-primary)]">
                        {unlocked
                          ? `✓ ${sp.suggestedFor}`
                          : `${language === 'id' ? 'Syarat' : 'Unlock'}: ${sp.unlockRequirement}`}
                      </div>
                    </div>
                  </div>
                );
              },
            )}
          </div>
        </StationeryCard>
      )}

      {/* SUBMENU 3: GARDEN DECORATIONS */}
      {subTab === 'decorations' && (
        <StationeryCard>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                {language === 'id' ? 'Dekorasi Taman' : 'Garden Decorations'}
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                {language === 'id'
                  ? 'Pilih slot taman lalu pasang, ganti, atau lepas dekorasi.'
                  : 'Select a garden slot, then place, change, or remove unlocked decorations.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[0, 1, 2, 3].map((slotIdx) => {
                const placed = garden.placedDecorations.find((d) => d.slotIndex === slotIdx);
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    onClick={() => setSelectedSlotForDecorTab(slotIdx)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
                      selectedSlotForDecorTab === slotIdx
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    Slot {slotIdx + 1} {placed ? '•' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {GARDEN_DECORATIONS.map((rawDecor) => {
              const decor = getDecorText(rawDecor, language);
              const unlocked = garden.unlockedDecorations.includes(decor.id);
              const isPlacedHere = garden.placedDecorations.some(
                (d) => d.slotIndex === selectedSlotForDecorTab && d.decorationId === decor.id,
              );
              return (
                <div
                  key={decor.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <DecorationIllustration decorationId={decor.id} size={56} locked={!unlocked} />
                    <div>
                      <div className="text-sm font-bold text-[var(--ink-primary)]">{decor.name}</div>
                      <p className="text-[11px] text-[var(--ink-secondary)]">{decor.description}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    {!unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ink-muted)]">
                        <Lock className="h-3 w-3" /> {decor.unlockRequirement}
                      </span>
                    ) : isPlacedHere ? (
                      <button
                        type="button"
                        onClick={() => removeDecoration(selectedSlotForDecorTab)}
                        className="w-full rounded-xl border border-rose-200 bg-rose-50 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        {language === 'id' ? 'Lepas Dekorasi' : 'Remove Decoration'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => placeDecoration(selectedSlotForDecorTab, decor.id)}
                        className="w-full rounded-xl bg-[var(--accent-primary)] py-1.5 text-xs font-bold text-white hover:opacity-95"
                      >
                        {language === 'id'
                          ? `Pasang Dekorasi (Slot ${selectedSlotForDecorTab + 1})`
                          : `Place Decoration (Slot ${selectedSlotForDecorTab + 1})`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </StationeryCard>
      )}

      {/* SUBMENU 4: GARDEN REWARDS */}
      {subTab === 'rewards' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <StationeryCard>
            <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
              {language === 'id' ? 'Hadiah Level Taman' : 'Level-Up Rewards'}
            </h2>
            <div className="space-y-2.5">
              {GARDEN_LEVELS.map((lvl) => {
                const reached = garden.level >= lvl.level;
                return (
                  <div
                    key={lvl.level}
                    className={`flex items-center justify-between rounded-2xl border p-3 ${
                      reached
                        ? 'border-emerald-200 bg-emerald-50/70'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper)] opacity-75'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-[var(--ink-primary)]">
                        Level {lvl.level} — {getLevelName(lvl, language)}
                      </div>
                      <div className="text-[11px] text-[var(--ink-secondary)]">
                        {getLevelRewardText(lvl, language)}
                      </div>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)]">
                      {reached ? (language === 'id' ? '✓ Terbuka' : '✓ Unlocked') : `${lvl.minPoints} GP`}
                    </span>
                  </div>
                );
              })}
            </div>
          </StationeryCard>

          <StationeryCard>
            <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
              {language === 'id' ? 'Pencapaian Terbuka' : 'Unlocked Achievements'}
            </h2>
            {garden.achievements.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-6 text-center text-xs text-[var(--ink-secondary)]">
                {language === 'id'
                  ? 'Selesaikan tugas, kebiasaan, jurnal, atau target untuk membuka hadiah pertama tamanmu!'
                  : 'Complete tasks, habits, journals, or goals to unlock your first garden rewards!'}
              </p>
            ) : (
              <div className="space-y-2">
                {garden.achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className="flex items-center justify-between rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-[var(--ink-primary)]">{ach.title}</div>
                      <div className="text-[11px] text-[var(--ink-secondary)]">{ach.description}</div>
                    </div>
                    <span className="rounded-full bg-[var(--accent-primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-primary)]">
                      {ach.rewardLabel}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </StationeryCard>
        </div>
      )}

      {/* SUBMENU 5: GARDEN PROGRESS */}
      {subTab === 'progress' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StationeryCard>
              <div className="text-[11px] font-bold text-[var(--ink-secondary)]">
                {language === 'id' ? 'Total Poin Tumbuh' : 'Total Growth Points'}
              </div>
              <div className="font-hand text-3xl font-bold text-[var(--ink-primary)]">
                {garden.growthPoints}
              </div>
            </StationeryCard>
            <StationeryCard>
              <div className="text-[11px] font-bold text-[var(--ink-secondary)]">
                {language === 'id' ? 'Target Selesai' : 'Completed Goals'}
              </div>
              <div className="font-hand text-3xl font-bold text-[var(--ink-primary)]">
                {garden.completedGoalsCount}
              </div>
            </StationeryCard>
            <StationeryCard>
              <div className="text-[11px] font-bold text-[var(--ink-secondary)]">
                {language === 'id' ? 'Tanaman Mekar' : 'Blooming Plants'}
              </div>
              <div className="font-hand text-3xl font-bold text-[var(--ink-primary)]">
                {garden.totalBloomedCount}
              </div>
            </StationeryCard>
            <StationeryCard>
              <div className="text-[11px] font-bold text-[var(--ink-secondary)]">
                {language === 'id' ? 'Spesies Terkumpul' : 'Collected Species'}
              </div>
              <div className="font-hand text-3xl font-bold text-[var(--ink-primary)]">
                {garden.unlockedSpecies.length}/{PLANT_SPECIES.length}
              </div>
            </StationeryCard>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <StationeryCard>
              <h3 className="font-round mb-3 text-sm font-bold text-[var(--ink-primary)]">
                {language === 'id' ? 'Pertumbuhan Mingguan (GP)' : 'Weekly Growth (GP)'}
              </h3>
              {weeklyEntries.length === 0 ? (
                <p className="text-xs text-[var(--ink-muted)]">
                  {language === 'id' ? 'Belum ada pertumbuhan mingguan.' : 'No weekly growth recorded yet.'}
                </p>
              ) : (
                <div className="space-y-2">
                  {weeklyEntries.map(([wk, pts]) => (
                    <div key={wk} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span>{wk}</span>
                        <span>{pts} GP</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-soft)]">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${Math.min(100, pts)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </StationeryCard>

            <StationeryCard>
              <h3 className="font-round mb-3 text-sm font-bold text-[var(--ink-primary)]">
                {language === 'id' ? 'Pertumbuhan Bulanan (GP)' : 'Monthly Growth (GP)'}
              </h3>
              {monthlyEntries.length === 0 ? (
                <p className="text-xs text-[var(--ink-muted)]">
                  {language === 'id' ? 'Belum ada pertumbuhan bulanan.' : 'No monthly growth recorded yet.'}
                </p>
              ) : (
                <div className="space-y-2">
                  {monthlyEntries.map(([mo, pts]) => (
                    <div key={mo} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span>{mo}</span>
                        <span>{pts} GP</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-soft)]">
                        <div
                          className="h-full rounded-full bg-[var(--accent-primary)]"
                          style={{ width: `${Math.min(100, pts / 2)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </StationeryCard>
          </div>
        </div>
      )}

      {/* SUBMENU 6: GARDEN SETTINGS */}
      {subTab === 'settings' && (
        <div className="space-y-4">
          <StationeryCard>
            <h2 className="font-round mb-3 text-base font-bold text-[var(--ink-primary)]">
              {language === 'id' ? 'Pengaturan Taman' : 'Garden Settings'}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
                  {language === 'id' ? 'Nama Taman' : 'Garden Name'}
                </label>
                <input
                  type="text"
                  value={garden.gardenName}
                  onChange={(e) => updateGardenSettings({ gardenName: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                />
              </div>

              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={() => updateGardenSettings({ showButterflies: !garden.showButterflies })}
                  className={`flex-1 rounded-xl border py-2 text-xs font-bold ${
                    garden.showButterflies
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {language === 'id' ? 'Kupu-kupu:' : 'Butterflies:'}{' '}
                  {garden.showButterflies ? (language === 'id' ? 'Aktif' : 'On') : language === 'id' ? 'Mati' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateGardenSettings({ animationsEnabled: !garden.animationsEnabled })
                  }
                  className={`flex-1 rounded-xl border py-2 text-xs font-bold ${
                    garden.animationsEnabled
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {language === 'id' ? 'Animasi:' : 'Animations:'}{' '}
                  {garden.animationsEnabled ? (language === 'id' ? 'Aktif' : 'On') : language === 'id' ? 'Mati' : 'Off'}
                </button>
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-2 block text-xs font-bold text-[var(--ink-secondary)]">
                {language === 'id' ? 'Tema Taman' : 'Garden Themes'}
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {GARDEN_THEMES.map((rawGt) => {
                  const gt = getThemeText(rawGt, language);
                  const unlocked = garden.unlockedThemes.includes(gt.id);
                  const active = garden.theme === gt.id;
                  return (
                    <button
                      key={gt.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => updateGardenSettings({ theme: gt.id })}
                      className={`flex items-center justify-between rounded-2xl border p-3 text-left transition ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                          : unlocked
                            ? 'border-[var(--border-paper)] bg-[var(--bg-paper)] hover:bg-[var(--bg-soft)]'
                            : 'cursor-not-allowed border-dashed border-[var(--border-paper)] bg-[var(--bg-paper)]/60 opacity-65'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-6 w-6 rounded-full border border-black/10 shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${gt.skyTop}, ${gt.grassTop})`,
                          }}
                        />
                        <div>
                          <div className="text-xs font-bold text-[var(--ink-primary)]">{gt.name}</div>
                          <div className="text-[10px] text-[var(--ink-muted)]">
                            {unlocked
                              ? active
                                ? language === 'id'
                                  ? 'Aktif'
                                  : 'Active'
                                : language === 'id'
                                  ? 'Terbuka'
                                  : 'Unlocked'
                              : gt.unlockRequirement}
                          </div>
                        </div>
                      </div>
                      {!unlocked && <Lock className="h-3.5 w-3.5 text-[var(--ink-muted)]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </StationeryCard>

          <StationeryCard>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-round text-sm font-bold text-[var(--ink-primary)]">
                  {language === 'id' ? 'Cadangan Taman (Ekspor & Impor)' : 'Garden Backup (Export & Import)'}
                </h3>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {language === 'id'
                    ? 'Simpan progres tamanmu atau pulihkan dari file cadangan JSON.'
                    : 'Save your garden progress or restore from a JSON backup.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExportGarden}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                >
                  <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" />{' '}
                  {language === 'id' ? 'Ekspor Taman' : 'Export Garden'}
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]">
                  <Upload className="h-3.5 w-3.5 text-[var(--accent-primary)]" />{' '}
                  {language === 'id' ? 'Impor Taman' : 'Import Garden'}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => void handleImportGarden(e)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            {backupNotice && (
              <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <Check className="h-3.5 w-3.5" /> {backupNotice}
              </div>
            )}
          </StationeryCard>
        </div>
      )}

      {/* Plant Seed Modal */}
      <PlantSeedModal open={plantModalOpen} onClose={() => setPlantModalOpen(false)} />

      {/* Bloom Celebration Modal */}
      {bloomCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
          <div
            className="paper-card w-full max-w-sm p-6 text-center"
            style={{ animation: 'garden-pop 0.3s ease-out' }}
          >
            <div className="mx-auto flex justify-center">
              <PlantIllustration speciesId={bloomCelebration.speciesId} stage={5} size={110} />
            </div>
            <h2 className="font-hand mt-2 text-3xl font-bold text-[var(--ink-primary)]">
              {language === 'id'
                ? 'Taman kecilmu bermekaran! Kamu berhasil!'
                : 'Your little garden is blooming! You did it!'}
            </h2>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {bloomCelebration.plantName}{' '}
              {language === 'id' ? 'mencapai 100% dan mekar!' : 'reached 100% and bloomed!'}
            </p>
            <button
              type="button"
              onClick={clearBloomCelebration}
              className="mt-4 rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-xs font-bold text-white"
            >
              {language === 'id' ? 'Hore!' : 'Yay!'}
            </button>
          </div>
        </div>
      )}

      {/* Level Up Celebration Modal */}
      {levelUpCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
          <div
            className="paper-card w-full max-w-sm p-6 text-center"
            style={{ animation: 'garden-pop 0.3s ease-out' }}
          >
            <Sparkles className="mx-auto h-10 w-10 text-amber-500" />
            <h2 className="font-hand mt-2 text-3xl font-bold text-[var(--ink-primary)]">
              Level {levelUpCelebration.level}: {levelUpCelebration.name}!
            </h2>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {language === 'id' ? 'Terbuka:' : 'Unlocked:'} {levelUpCelebration.rewardText}
            </p>
            <button
              type="button"
              onClick={clearLevelUpCelebration}
              className="mt-4 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white"
            >
              {language === 'id' ? 'Lanjut Bertumbuh' : 'Continue Growing'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
