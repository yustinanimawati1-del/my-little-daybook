import React, { useId } from 'react';
import { useApp } from '../../context/AppContext';
import { WashiTapeStrip, type WashiPattern } from './WashiTapeStrip';

interface StationeryCardProps {
  children: React.ReactNode;
  className?: string;
  washi?: boolean;
  washiColor?: string;
  washiPattern?: WashiPattern;
}

export const StationeryCard: React.FC<StationeryCardProps> = ({
  children,
  className = '',
  washi = false,
  washiColor,
  washiPattern,
}) => {
  const { user } = useApp();
  const cardUid = useId();
  const isCompact = user?.cardDensity === 'compact';

  return (
    <section
      className={`paper-card relative transition-all duration-200 ${
        isCompact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'
      } ${className}`}
    >
      {washi && (
        <WashiTapeStrip
          pattern={washiPattern}
          theme={user?.theme}
          seedKey={`${washiColor ?? ''}-${cardUid}`}
          baseColor={washiColor}
        />
      )}
      {children}
    </section>
  );
};
