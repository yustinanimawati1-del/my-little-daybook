import React from 'react';
import { useApp } from '../../context/AppContext';

interface StationeryCardProps {
  children: React.ReactNode;
  className?: string;
  washi?: boolean;
  washiColor?: string;
}

export const StationeryCard: React.FC<StationeryCardProps> = ({
  children,
  className = '',
  washi = false,
  washiColor,
}) => {
  const { user } = useApp();
  const isCompact = user?.cardDensity === 'compact';

  return (
    <section
      className={`paper-card relative transition-all duration-200 ${
        isCompact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'
      } ${className}`}
    >
      {washi && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 -rotate-2 rounded-xs opacity-90"
          style={{
            backgroundColor: washiColor ?? 'var(--accent-primary-soft)',
            borderLeft: '2px dotted rgba(255,255,255,0.8)',
            borderRight: '2px dotted rgba(255,255,255,0.8)',
          }}
        />
      )}
      {children}
    </section>
  );
};
