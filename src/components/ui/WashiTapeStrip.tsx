import React, { useId } from 'react';
import type { ThemeId } from '../../types';

export type WashiPattern =
  | 'polkadot'
  | 'stripes'
  | 'clouds'
  | 'coffee'
  | 'matcha'
  | 'sakura'
  | 'vintage'
  | 'love';

const THEME_TAPE_ROTATION: Record<ThemeId, WashiPattern[]> = {
  'pastel-kawaii': ['coffee', 'polkadot', 'love', 'stripes', 'clouds', 'sakura', 'matcha', 'vintage'],
  'sakura-garden': ['sakura', 'love', 'polkadot', 'clouds', 'stripes', 'vintage'],
  'matcha-days': ['matcha', 'clouds', 'polkadot', 'vintage', 'stripes', 'love'],
  'creamy-cafe': ['coffee', 'vintage', 'stripes', 'polkadot', 'love', 'matcha'],
  'minimal-mono': ['stripes', 'polkadot', 'vintage', 'clouds'],
  'burgundy-rose': ['love', 'sakura', 'vintage', 'stripes', 'polkadot'],
  'cloud-blue': ['clouds', 'polkadot', 'stripes', 'love', 'sakura'],
};

const TILT_CLASSES = ['-rotate-3', 'rotate-2', '-rotate-2', 'rotate-3', '-rotate-1', 'rotate-1'];

function hashSeed(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function pickWashiPattern(theme: ThemeId | undefined, seedKey: string): WashiPattern {
  const list = THEME_TAPE_ROTATION[theme ?? 'pastel-kawaii'] ?? THEME_TAPE_ROTATION['pastel-kawaii'];
  return list[hashSeed(seedKey) % list.length];
}

export const WashiTapeStrip: React.FC<{
  pattern?: WashiPattern;
  theme?: ThemeId;
  seedKey?: string;
  baseColor?: string;
  className?: string;
}> = ({ pattern, theme = 'pastel-kawaii', seedKey = 'default', baseColor, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const chosen = pattern ?? pickWashiPattern(theme, seedKey);
  const tilt = TILT_CLASSES[hashSeed(seedKey + chosen) % TILT_CLASSES.length];
  const isMono = theme === 'minimal-mono';

  const bgPalette: Record<WashiPattern, string> = isMono
    ? {
        polkadot: '#EAEAE6',
        stripes: '#F1F1EE',
        clouds: '#EAEAE6',
        coffee: '#E6E5E1',
        matcha: '#E8E9E4',
        sakura: '#EFEFED',
        vintage: '#E7E5DF',
        love: '#EBEAE6',
      }
    : {
        polkadot: baseColor ?? '#F7CAD6',
        stripes: baseColor ?? '#CFE7F8',
        clouds: baseColor ?? '#D8ECFA',
        coffee: baseColor ?? '#EED9C4',
        matcha: baseColor ?? '#D3E8D4',
        sakura: baseColor ?? '#FADCE6',
        vintage: baseColor ?? '#EFE2CC',
        love: baseColor ?? '#F9D3DE',
      };

  const ink = isMono ? '#4A4843' : '#5C4033';
  const accent = isMono ? '#787774' : '#E87A90';
  const bg = bgPalette[chosen];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -top-3 left-1/2 z-10 h-5 w-24 -translate-x-1/2 select-none drop-shadow-2xs ${tilt} ${className}`}
    >
      <svg viewBox="0 0 120 24" className="h-full w-full overflow-visible" fill="none">
        <defs>
          <clipPath id={`washi-clip-${uid}`}>
            {/* Hand-torn zigzag washi tape silhouette */}
            <path d="M4,1 L116,1 L119,5 L115,9 L119,13 L115,17 L118,22 L4,22 L1,18 L5,14 L1,10 L5,6 Z" />
          </clipPath>

          {chosen === 'polkadot' && (
            <pattern id={`pat-${uid}`} width="16" height="16" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill={bg} />
              <circle cx="4" cy="5" r="2.3" fill="#FFFDF9" opacity="0.9" />
              <circle cx="12" cy="12" r="2.3" fill="#FFFDF9" opacity="0.9" />
              <circle cx="12" cy="3" r="1.2" fill={accent} opacity="0.55" />
            </pattern>
          )}

          {chosen === 'stripes' && (
            <pattern id={`pat-${uid}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
              <rect width="12" height="12" fill={bg} />
              <rect x="0" y="0" width="5" height="12" fill="#FFFDF9" opacity="0.65" />
              <line x1="6" y1="0" x2="6" y2="12" stroke={ink} strokeWidth="0.7" opacity="0.22" />
            </pattern>
          )}

          {chosen === 'clouds' && (
            <pattern id={`pat-${uid}`} width="28" height="22" patternUnits="userSpaceOnUse">
              <rect width="28" height="22" fill={bg} />
              <path
                d="M5 14C5 12 6.5 10.5 8.5 10.5C9.3 8.8 11 7.8 13 7.8C15.5 7.8 17.5 9.6 17.8 12C19.5 12.3 20.8 13.7 20.8 15.3C20.8 17 19.3 18.2 17.5 18.2H7.5C6 18.2 5 17 5 15.6V14Z"
                fill="#FFFDF9"
                stroke={ink}
                strokeWidth="0.9"
                opacity="0.92"
              />
              <circle cx="24" cy="6" r="1.1" fill="#FFFDF9" opacity="0.9" />
            </pattern>
          )}

          {chosen === 'coffee' && (
            <pattern id={`pat-${uid}`} width="26" height="22" patternUnits="userSpaceOnUse">
              <rect width="26" height="22" fill={bg} />
              {/* Tiny coffee cup */}
              <path d="M5 10H13V15C13 17.2 11.2 18.5 9 18.5C6.8 18.5 5 17.2 5 15V10Z" fill="#FFFDF9" stroke={ink} strokeWidth="1" />
              <path d="M13 11.5H14.6C15.5 11.5 16 12.1 16 13C16 13.9 15.5 14.5 14.6 14.5H13" stroke={ink} strokeWidth="0.9" />
              <path d="M7.5 7.5C7.5 6.3 8.5 6 8.5 5M10.5 7.5C10.5 6.3 11.5 6 11.5 5" stroke={ink} strokeWidth="0.8" strokeLinecap="round" />
              {/* Coffee bean */}
              <ellipse cx="21" cy="13" rx="2.3" ry="3" transform="rotate(20 21 13)" fill={isMono ? '#888' : '#8B5E3C'} stroke={ink} strokeWidth="0.8" />
            </pattern>
          )}

          {chosen === 'matcha' && (
            <pattern id={`pat-${uid}`} width="26" height="22" patternUnits="userSpaceOnUse">
              <rect width="26" height="22" fill={bg} />
              {/* Matcha leaf */}
              <path d="M6 15C6 10 10 7 14 7C14 12 11 16 6 15Z" fill={isMono ? '#B5B5B0' : '#7FA878'} stroke={ink} strokeWidth="0.9" />
              <path d="M6 15L12 9" stroke={ink} strokeWidth="0.7" />
              {/* Tiny matcha swirl */}
              <circle cx="20" cy="14" r="3.2" fill="#FFFDF9" stroke={ink} strokeWidth="0.8" />
              <circle cx="20" cy="14" r="1.4" fill={isMono ? '#888' : '#6A9663'} />
            </pattern>
          )}

          {chosen === 'sakura' && (
            <pattern id={`pat-${uid}`} width="26" height="22" patternUnits="userSpaceOnUse">
              <rect width="26" height="22" fill={bg} />
              {/* 5-petal sakura blossom */}
              <g transform="translate(11,11)">
                <circle cx="0" cy="-3.8" r="2.3" fill="#FFFDF9" />
                <circle cx="3.6" cy="-1.2" r="2.3" fill="#FFFDF9" />
                <circle cx="2.2" cy="3.1" r="2.3" fill="#FFFDF9" />
                <circle cx="-2.2" cy="3.1" r="2.3" fill="#FFFDF9" />
                <circle cx="-3.6" cy="-1.2" r="2.3" fill="#FFFDF9" />
                <circle cx="0" cy="0" r="1.5" fill={isMono ? '#787774' : '#F48FB1'} />
              </g>
              <ellipse cx="22" cy="6" rx="2" ry="1.1" transform="rotate(-25 22 6)" fill="#FFFDF9" opacity="0.85" />
            </pattern>
          )}

          {chosen === 'vintage' && (
            <pattern id={`pat-${uid}`} width="28" height="22" patternUnits="userSpaceOnUse">
              <rect width="28" height="22" fill={bg} />
              <line x1="0" y1="5" x2="28" y2="5" stroke={ink} strokeWidth="0.7" strokeDasharray="3 2" opacity="0.35" />
              <line x1="0" y1="18" x2="28" y2="18" stroke={ink} strokeWidth="0.7" strokeDasharray="3 2" opacity="0.35" />
              <circle cx="14" cy="11.5" r="4" stroke={ink} strokeWidth="0.9" strokeDasharray="2 1.5" opacity="0.65" />
              <path d="M14 9.2V13.8M11.7 11.5H16.3" stroke={ink} strokeWidth="0.8" opacity="0.65" />
            </pattern>
          )}

          {chosen === 'love' && (
            <pattern id={`pat-${uid}`} width="24" height="22" patternUnits="userSpaceOnUse">
              <rect width="24" height="22" fill={bg} />
              <path
                d="M12 16.5C12 16.5 6.5 13 6.5 9.2C6.5 7.4 7.9 6.2 9.5 6.2C10.6 6.2 11.5 6.8 12 7.7C12.5 6.8 13.4 6.2 14.5 6.2C16.1 6.2 17.5 7.4 17.5 9.2C17.5 13 12 16.5 12 16.5Z"
                fill={isMono ? '#787774' : '#F48FB1'}
                stroke={ink}
                strokeWidth="0.9"
              />
              <circle cx="20" cy="6" r="1.2" fill="#FFFDF9" opacity="0.9" />
            </pattern>
          )}
        </defs>

        <rect
          x="0"
          y="0"
          width="120"
          height="24"
          fill={`url(#pat-${uid})`}
          clipPath={`url(#washi-clip-${uid})`}
          opacity="0.94"
        />
      </svg>
    </div>
  );
};
