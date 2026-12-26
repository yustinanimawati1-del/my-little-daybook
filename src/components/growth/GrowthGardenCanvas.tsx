import React, { useState } from 'react';
import { Lock, Plus, Sparkles, Sprout, Trash2, X } from 'lucide-react';
import {
  GARDEN_DECORATIONS,
  GARDEN_THEMES,
  getPlantText,
  PLANT_SPECIES,
  STAGE_LABELS,
} from '../../data/growthCatalog';
import { useApp } from '../../context/AppContext';
import { useGrowth } from '../../context/GrowthContext';
import { pickText } from '../../i18n/translations';
import type { DecorationId, PlantedItem } from '../../types/growth';
import { DecorationIllustration } from './DecorationIllustration';
import { PlantIllustration } from './PlantIllustration';

interface GrowthGardenCanvasProps {
  onOpenPlantModal: () => void;
}

const DECORATION_SLOTS = [
  { index: 0, label: 'Left Meadow', idLabel: 'Padang Kiri' },
  { index: 1, label: 'Top Path', idLabel: 'Jalan Atas' },
  { index: 2, label: 'Right Meadow', idLabel: 'Padang Kanan' },
  { index: 3, label: 'Front Corner', idLabel: 'Sudut Depan' },
];

const STAGE_ID_LABELS: Record<number, string> = {
  1: 'Benih',
  2: 'Tunas',
  3: 'Tumbuh',
  4: 'Kuncup',
  5: 'Mekar',
};

export const GrowthGardenCanvas: React.FC<GrowthGardenCanvasProps> = ({
  onOpenPlantModal,
}) => {
  const { language } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);
  const {
    garden,
    nurturePlant,
    removePlant,
    placeDecoration,
    removeDecoration,
  } = useGrowth();

  const [selectedPlant, setSelectedPlant] = useState<PlantedItem | null>(null);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);

  const theme =
    GARDEN_THEMES.find((t) => t.id === garden.theme) ?? GARDEN_THEMES[0];

  const totalPlots = Math.max(6, garden.plants.length + 1);

  // Deduplicate by plant id in case plotIndex had gaps
  const placedIds = new Set<string>();
  const normalizedPlots = Array.from({ length: totalPlots }, (_, idx) => {
    const byPlot = garden.plants.find((p) => p.plotIndex === idx && !placedIds.has(p.id));
    if (byPlot) {
      placedIds.add(byPlot.id);
      return byPlot;
    }
    const fallback = garden.plants.find((p) => !placedIds.has(p.id));
    if (fallback && idx >= garden.plants.length - 1) {
      placedIds.add(fallback.id);
      return fallback;
    }
    return undefined;
  });

  const getSlotDecoration = (slotIndex: number): DecorationId | undefined =>
    garden.placedDecorations.find((d) => d.slotIndex === slotIndex)?.decorationId;

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-[var(--border-paper)] shadow-sm"
      style={{
        background: `linear-gradient(180deg, ${theme.skyTop} 0%, ${theme.skyBottom} 42%, ${theme.grassTop} 42%, ${theme.grassBottom} 100%)`,
      }}
    >
      {/* Sky: Soft Sun, Clouds, and Cozy Trees */}
      <div className="relative h-32 w-full px-4 pt-4 sm:h-36">
        {/* Soft Sun */}
        <div
          className="absolute top-4 right-8 h-12 w-12 rounded-full opacity-80 shadow-sm"
          style={{ backgroundColor: '#FBE6A2' }}
        />

        {/* Hand-drawn Clouds */}
        <svg className="absolute top-5 left-6 h-10 w-24 opacity-85" viewBox="0 0 100 45" fill="none">
          <path
            d="M20 35h58a12 12 0 0 0 2-23.8A16 16 0 0 0 50 9a14 14 0 0 0-26 7A10 10 0 0 0 20 35z"
            fill="#FFFDF9"
            stroke="#DFD5CC"
            strokeWidth="2"
          />
        </svg>
        <svg className="hidden sm:block absolute top-8 left-1/3 h-9 w-20 opacity-75" viewBox="0 0 100 45" fill="none">
          <path
            d="M20 35h58a12 12 0 0 0 2-23.8A16 16 0 0 0 50 9a14 14 0 0 0-26 7A10 10 0 0 0 20 35z"
            fill="#FFFDF9"
            stroke="#DFD5CC"
            strokeWidth="2"
          />
        </svg>

        {/* Animated Butterflies */}
        {garden.showButterflies && (
          <>
            <div
              className="pointer-events-none absolute top-10 left-1/4"
              style={
                garden.animationsEnabled
                  ? { animation: 'garden-flutter 6s ease-in-out infinite' }
                  : undefined
              }
            >
              <DecorationIllustration decorationId="butterfly" size={34} />
            </div>
            <div
              className="pointer-events-none absolute top-14 right-1/4"
              style={
                garden.animationsEnabled
                  ? { animation: 'garden-flutter 7.5s ease-in-out infinite reverse' }
                  : undefined
              }
            >
              <DecorationIllustration decorationId="butterfly" size={28} />
            </div>
          </>
        )}

        {/* Cozy Side Trees */}
        <svg className="absolute -bottom-2 left-2 h-24 w-20 opacity-90" viewBox="0 0 80 100" fill="none">
          <rect x="35" y="60" width="10" height="32" rx="3" fill="#B88D6F" stroke="#5D4B47" strokeWidth="2" />
          <circle cx="40" cy="44" r="24" fill="#A6CF9A" stroke="#5D4B47" strokeWidth="2" />
          <circle cx="28" cy="48" r="14" fill="#B9DDB0" stroke="#5D4B47" strokeWidth="1.8" />
          <circle cx="52" cy="48" r="14" fill="#94C288" stroke="#5D4B47" strokeWidth="1.8" />
        </svg>
        <svg className="absolute -bottom-2 right-2 h-24 w-20 opacity-90" viewBox="0 0 80 100" fill="none">
          <rect x="35" y="60" width="10" height="32" rx="3" fill="#B88D6F" stroke="#5D4B47" strokeWidth="2" />
          <circle cx="40" cy="44" r="22" fill={garden.theme === 'sakura' ? '#FADADD' : '#A6CF9A'} stroke="#5D4B47" strokeWidth="2" />
          <circle cx="51" cy="49" r="13" fill={garden.theme === 'sakura' ? '#F7C1CE' : '#94C288'} stroke="#5D4B47" strokeWidth="1.8" />
        </svg>
      </div>

      {/* Decoration Slots Bar */}
      <div className="relative z-10 mx-4 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/55 px-3 py-2 backdrop-blur-xs border border-white/70">
        {DECORATION_SLOTS.map((slot) => {
          const placedId = getSlotDecoration(slot.index);
          const decorMeta = placedId
            ? GARDEN_DECORATIONS.find((d) => d.id === placedId)
            : null;
          const slotLabel = language === 'id' ? slot.idLabel : slot.label;
          return (
            <button
              key={slot.index}
              type="button"
              onClick={() => setActiveSlot(slot.index)}
              className="flex items-center gap-2 rounded-xl border border-dashed border-[#C7B8AE] bg-white/70 px-2.5 py-1.5 text-left transition hover:bg-white"
            >
              {placedId ? (
                <>
                  <DecorationIllustration decorationId={placedId} size={32} />
                  <div className="text-[11px]">
                    <div className="font-bold text-[#4A3C39]">{decorMeta?.name}</div>
                    <div className="text-[10px] text-[#7D6D69]">{slotLabel}</div>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-1.5 px-1 py-1 text-[11px] font-semibold text-[#7D6D69]">
                  <Plus className="h-3.5 w-3.5" />
                  <span>{slotLabel}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Planting Plots Grid */}
      <div className="relative z-10 px-4 pb-6 pt-2">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {normalizedPlots.map((plant, idx) => {
            if (!plant) {
              return (
                <button
                  key={`empty-${idx}`}
                  type="button"
                  onClick={onOpenPlantModal}
                  className="group flex min-h-[156px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#A9927E]/60 bg-[#FFFDF9]/55 p-3 text-center transition hover:border-[var(--accent-primary)] hover:bg-[#FFFDF9]/85"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/85 text-[var(--accent-primary)] shadow-2xs transition group-hover:scale-105">
                    <Sprout className="h-5 w-5" />
                  </div>
                  <span className="mt-2 text-xs font-bold text-[#5D4B47]">
                    {tx('Plant Seed', 'Tanam Benih')}
                  </span>
                  <span className="text-[10px] text-[#7E6F6B]">
                    {tx('Link a goal or grow', 'Hubungkan target atau rawat')}
                  </span>
                </button>
              );
            }

            const species =
              PLANT_SPECIES.find((s) => s.id === plant.speciesId) ?? PLANT_SPECIES[0];

            return (
              <button
                key={plant.id}
                type="button"
                onClick={() => setSelectedPlant(plant)}
                className="flex min-h-[156px] flex-col items-center justify-between rounded-2xl border border-white/80 bg-[#FFFDF9]/80 p-3 text-center shadow-2xs transition hover:-translate-y-0.5 hover:bg-white"
              >
                <div className="flex w-full items-center justify-between text-[10px] font-bold">
                  <span className="rounded-full bg-[var(--bg-soft)] px-2 py-0.5 text-[#5D4B47]">
                    {language === 'id' ? STAGE_ID_LABELS[plant.stage] : STAGE_LABELS[plant.stage]}
                  </span>
                  <span className="text-[#7E6F6B]">{plant.progress}%</span>
                </div>

                <PlantIllustration
                  speciesId={plant.speciesId}
                  stage={plant.stage}
                  size={74}
                  animated={garden.animationsEnabled}
                />

                <div className="w-full">
                  <div className="truncate text-xs font-bold text-[#4A3C39]">
                    {plant.customName || species.name}
                  </div>
                  {plant.linkedGoalTitle && (
                    <div className="truncate text-[10px] font-medium text-[#7E6F6B]">
                      {plant.linkedGoalTitle}
                    </div>
                  )}
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE7DF]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${plant.progress}%`,
                        backgroundColor: species.petalColor,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Plant Detail Modal */}
      {selectedPlant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
          <div className="paper-card w-full max-w-sm p-5">
            {(() => {
              const sp = getPlantText(
                PLANT_SPECIES.find((s) => s.id === selectedPlant.speciesId) ?? PLANT_SPECIES[0],
                language,
              );
              const livePlant =
                garden.plants.find((p) => p.id === selectedPlant.id) ?? selectedPlant;
              return (
                <>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                      {livePlant.customName || sp.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedPlant(null)}
                      aria-label="Close"
                      className="rounded-full border border-[var(--border-paper)] p-1 text-[var(--ink-secondary)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-col items-center rounded-2xl bg-[var(--bg-soft)]/60 p-4">
                    <PlantIllustration
                      speciesId={livePlant.speciesId}
                      stage={livePlant.stage}
                      size={104}
                      animated={garden.animationsEnabled}
                    />
                    <div className="mt-2 text-xs font-bold text-[var(--ink-primary)]">
                      {tx('Stage', 'Tahap')} {livePlant.stage}:{' '}
                      {language === 'id' ? STAGE_ID_LABELS[livePlant.stage] : STAGE_LABELS[livePlant.stage]} ({livePlant.progress}%)
                    </div>
                    {livePlant.linkedGoalTitle && (
                      <div className="mt-1 text-center text-[11px] font-semibold text-[var(--ink-secondary)]">
                        {tx('Linked Goal:', 'Target Terhubung:')} {livePlant.linkedGoalTitle}
                      </div>
                    )}
                    <div className="mt-1 text-[10px] text-[var(--ink-muted)]">
                      {tx('Planted:', 'Ditanam:')} {livePlant.plantedAt}
                      {livePlant.bloomingAt ? ` · ${tx('Bloomed!', 'Sudah Mekar!')}` : ''}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        removePlant(livePlant.id);
                        setSelectedPlant(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> {tx('Remove', 'Hapus')}
                    </button>

                    {!livePlant.linkedGoalId && livePlant.progress < 100 && (
                      <button
                        type="button"
                        onClick={() => nurturePlant(livePlant.id, 25)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-95"
                      >
                        <Sparkles className="h-3.5 w-3.5" /> {tx('Water & Care (+25%)', 'Siram & Rawat (+25%)')}
                      </button>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Decoration Slot Picker Modal */}
      {activeSlot !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
          <div className="paper-card w-full max-w-md p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {tx('Choose Decoration', 'Pilih Dekorasi')} (
                {language === 'id'
                  ? DECORATION_SLOTS[activeSlot]?.idLabel
                  : DECORATION_SLOTS[activeSlot]?.label}
                )
              </h3>
              <button
                type="button"
                onClick={() => setActiveSlot(null)}
                aria-label="Close"
                className="rounded-full border border-[var(--border-paper)] p-1 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid max-h-72 grid-cols-2 gap-2.5 overflow-y-auto pr-1">
              {GARDEN_DECORATIONS.map((decor) => {
                const unlocked = garden.unlockedDecorations.includes(decor.id);
                return (
                  <button
                    key={decor.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      placeDecoration(activeSlot, decor.id);
                      setActiveSlot(null);
                    }}
                    className={`flex flex-col items-center rounded-2xl border p-3 text-center transition ${
                      unlocked
                        ? 'border-[var(--border-paper)] bg-[var(--bg-paper)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-soft)]'
                        : 'cursor-not-allowed border-dashed border-[var(--border-paper)] bg-[var(--bg-paper)]/60 opacity-65'
                    }`}
                  >
                    <DecorationIllustration decorationId={decor.id} size={48} locked={!unlocked} />
                    <div className="mt-1 text-xs font-bold text-[var(--ink-primary)]">
                      {decor.name}
                    </div>
                    {!unlocked && (
                      <div className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-[var(--ink-muted)]">
                        <Lock className="h-2.5 w-2.5" /> {decor.unlockRequirement}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {getSlotDecoration(activeSlot) && (
              <button
                type="button"
                onClick={() => {
                  removeDecoration(activeSlot);
                  setActiveSlot(null);
                }}
                className="mt-3 w-full rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                {tx('Remove Decoration from Slot', 'Lepas Dekorasi dari Slot')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
