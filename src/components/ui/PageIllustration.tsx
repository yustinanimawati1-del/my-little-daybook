import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  getThemePageIllustration,
  type IllustrationPageKey,
} from '../../config/themeIllustrations';

interface PageIllustrationProps {
  page: IllustrationPageKey;
  alt: string;
  fallback?: React.ReactNode;
  className?: string;
}

export const PageIllustration: React.FC<PageIllustrationProps> = ({
  page,
  alt,
  fallback = null,
  className = '',
}) => {
  const { user } = useApp();
  if (!user?.showDoodles) return null;

  const src = getThemePageIllustration(user.theme, page);
  if (!src) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`pointer-events-none h-12 w-12 shrink-0 select-none object-contain sm:h-16 sm:w-16 ${className}`}
    />
  );
};
