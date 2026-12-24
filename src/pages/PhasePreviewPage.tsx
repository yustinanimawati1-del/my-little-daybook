import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { NavSection } from '../types';
import { NotebookDoodle } from '../components/doodles/DoodleIcons';
import { NAV_ITEMS } from '../components/layout/AppShell';
import { StationeryCard } from '../components/ui/StationeryCard';

export const PhasePreviewPage: React.FC<{ section: NavSection }> = ({ section }) => {
  const { setActiveSection } = useApp();
  const meta = NAV_ITEMS.find((n) => n.id === section);

  return (
    <div className="mx-auto max-w-xl py-8">
      <StationeryCard washi className="text-center p-8">
        <div className="mx-auto mb-3 flex justify-center">
          <NotebookDoodle size={56} />
        </div>
        <h1 className="font-hand text-3xl font-bold text-[var(--ink-primary)]">
          {meta?.label ?? 'Journal Section'}
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          This page is queued for the next development phase. Right now, your Phase 1 foundation,
          themes, doodles, navigation, onboarding, and personalized Home Dashboard are ready to
          explore.
        </p>
        <button
          type="button"
          onClick={() => setActiveSection('dashboard')}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home Dashboard
        </button>
      </StationeryCard>
    </div>
  );
};
