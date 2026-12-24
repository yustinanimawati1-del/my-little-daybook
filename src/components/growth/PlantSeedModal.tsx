import React, { useState } from 'react';
import { Sprout, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useGrowth } from '../../context/GrowthContext';
import { PLANT_SPECIES } from '../../data/growthCatalog';
import type { PlantSpeciesId } from '../../types/growth';
import { PlantIllustration } from './PlantIllustration';

interface PlantSeedModalProps {
  open: boolean;
  onClose: () => void;
}

export const PlantSeedModal: React.FC<PlantSeedModalProps> = ({ open, onClose }) => {
  const { planner } = useApp();
  const { garden, plantSeed } = useGrowth();

  const [speciesId, setSpeciesId] = useState<PlantSpeciesId>('pink-daisy');
  const [linkedGoalId, setLinkedGoalId] = useState<string>('');
  const [customName, setCustomName] = useState('');

  if (!open) return null;

  const unlockedSpecies = PLANT_SPECIES.filter((s) => garden.unlockedSpecies.includes(s.id));
  const goals = planner.goalItems ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    plantSeed(speciesId, linkedGoalId || undefined, customName);
    setCustomName('');
    setLinkedGoalId('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
      <div className="paper-card w-full max-w-lg p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sprout className="h-5 w-5 text-[var(--accent-primary)]" />
            <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
              Plant a New Seed
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--ink-secondary)]">
              Choose Your Plant
            </label>
            <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
              {unlockedSpecies.map((sp) => {
                const selected = speciesId === sp.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setSpeciesId(sp.id)}
                    className={`flex flex-col items-center rounded-2xl border p-2.5 text-center transition ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper)] hover:bg-[var(--bg-soft)]'
                    }`}
                  >
                    <PlantIllustration speciesId={sp.id} stage={5} size={52} animated={false} />
                    <div className="mt-1 text-xs font-bold text-[var(--ink-primary)]">{sp.name}</div>
                    <div className="text-[10px] text-[var(--ink-muted)] line-clamp-1">
                      {sp.suggestedFor}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
              Link to a Goal (auto-grows as your goal progresses)
            </label>
            <select
              value={linkedGoalId}
              onChange={(e) => setLinkedGoalId(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
            >
              <option value="">No linked goal (manual nurturing)</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title} ({g.progress}%)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
              Custom Plant Nickname (optional)
            </label>
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="e.g. Morning Reading Lavender"
              className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold text-[var(--ink-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-95"
            >
              <Sprout className="h-3.5 w-3.5" /> Plant Seed
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
