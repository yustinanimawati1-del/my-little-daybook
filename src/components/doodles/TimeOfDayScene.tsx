import React from 'react';

export type DayPeriod = 'morning' | 'noon' | 'afternoon' | 'night';

export function getDayPeriod(hour = new Date().getHours()): DayPeriod {
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 15) return 'noon';
  if (hour >= 15 && hour < 18) return 'afternoon';
  return 'night';
}

export function getDayPeriodLabel(period: DayPeriod, isId: boolean): string {
  if (period === 'morning') return isId ? 'Selamat Pagi' : 'Good Morning';
  if (period === 'noon') return isId ? 'Selamat Siang' : 'Good Afternoon';
  if (period === 'afternoon') return isId ? 'Selamat Sore' : 'Good Evening';
  return isId ? 'Selamat Malam' : 'Good Night';
}

const STROKE = '#4A3C39';

export const TimeOfDayScene: React.FC<{
  period?: DayPeriod;
  className?: string;
}> = ({ period = getDayPeriod(), className = '' }) => {
  if (period === 'morning') {
    return (
      <svg
        viewBox="0 0 600 140"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="600" height="140" fill="#FFF3DF" />
        {/* Soft horizon hills */}
        <path
          d="M0 105C110 82 210 92 330 104C430 114 510 92 600 84V140H0V105Z"
          fill="#DCEFE2"
          stroke={STROKE}
          strokeWidth="2"
        />
        {/* Rising sun */}
        <circle cx="430" cy="72" r="24" fill="#FDE293" stroke={STROKE} strokeWidth="2.2" />
        <path
          d="M430 38V28M402 50L395 43M458 50L465 43M394 72H384M476 72H466"
          stroke={STROKE}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Fluffy clouds */}
        <path
          d="M488 46C488 40 493 36 499 36C501.5 31.5 506.5 29 512 29C520 29 526 34.5 527 41.5C532 42.5 536 46.5 536 51.5C536 57 531.5 61 526 61H496C491.5 61 488 57.5 488 53V46Z"
          fill="#FFFDF9"
          stroke={STROKE}
          strokeWidth="2"
        />
        <path
          d="M270 36C270 31.5 274 28 279 28C281 24.5 285 22.5 289.5 22.5C296 22.5 301 27 301.8 32.5C306 33.2 309 36.5 309 40.5C309 44.8 305.5 48 301 48H276.5C272.8 48 270 45 270 41.5V36Z"
          fill="#FFFDF9"
          stroke={STROKE}
          strokeWidth="1.8"
          opacity="0.85"
        />
        {/* Morning teacup on hill */}
        <path
          d="M505 88H537V101C537 107.5 530.5 112 521 112C511.5 112 505 107.5 505 101V88Z"
          fill="#F7C9D4"
          stroke={STROKE}
          strokeWidth="2"
        />
        <path
          d="M537 92H542C545 92 547 94 547 97C547 100 545 102 542 102H537"
          stroke={STROKE}
          strokeWidth="2"
        />
        <path
          d="M515 82C515 78.5 518.5 77.5 518.5 74M526 82C526 78.5 529.5 77.5 529.5 74"
          stroke={STROKE}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (period === 'noon') {
    return (
      <svg
        viewBox="0 0 600 140"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="600" height="140" fill="#E8F4FC" />
        {/* Cheerful midday sun */}
        <circle cx="515" cy="44" r="20" fill="#FDE293" stroke={STROKE} strokeWidth="2.2" />
        <path
          d="M515 16V8M515 80V72M487 44H479M551 44H543M495 24L489 18M541 70L535 64M535 24L541 18M489 70L495 64"
          stroke={STROKE}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Fluffy clouds */}
        <path
          d="M365 44C365 38 370 33.5 376 33.5C378.5 28.5 384 25.5 390 25.5C398.5 25.5 405 31.5 406 39C411.5 40 415.5 44.5 415.5 49.5C415.5 55 411 59.5 405 59.5H373.5C368.8 59.5 365 55.8 365 51V44Z"
          fill="#FFFDF9"
          stroke={STROKE}
          strokeWidth="2"
        />
        <path
          d="M245 34C245 30 248.5 27 252.5 27C254.5 23.5 258 21.5 262 21.5C267.5 21.5 272 25.5 272.8 30.5C276.5 31 279 34 279 37.5C279 41.2 276 44 272 44H250.5C247.5 44 245 41.5 245 38.5V34Z"
          fill="#FFFDF9"
          stroke={STROKE}
          strokeWidth="1.8"
          opacity="0.85"
        />
        {/* Green meadow */}
        <path
          d="M0 104C130 88 260 94 390 102C470 107 540 96 600 88V140H0V104Z"
          fill="#CFEAD6"
          stroke={STROKE}
          strokeWidth="2"
        />
        {/* Little daisy flowers */}
        <path d="M452 116V94" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
        <circle cx="452" cy="88" r="7.5" fill="#F7B7C8" stroke={STROKE} strokeWidth="1.8" />
        <circle cx="452" cy="88" r="3" fill="#FBE6A2" />
        <path d="M555 118V101" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="555" cy="96" r="6" fill="#FFFDF9" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="555" cy="96" r="2.5" fill="#FBE6A2" />
      </svg>
    );
  }

  if (period === 'afternoon') {
    return (
      <svg
        viewBox="0 0 600 140"
        preserveAspectRatio="xMidYMid slice"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="600" height="140" fill="#FCE5D8" />
        {/* Warm sunset band */}
        <path d="M0 72H600V140H0V72Z" fill="#FAD2CE" opacity="0.55" />
        {/* Setting sun */}
        <circle cx="455" cy="88" r="26" fill="#F8B88B" stroke={STROKE} strokeWidth="2.2" />
        {/* Gentle hills */}
        <path
          d="M0 106C120 86 240 100 370 104C465 107 535 90 600 86V140H0V106Z"
          fill="#E6D5EA"
          stroke={STROKE}
          strokeWidth="2"
        />
        {/* Little birds / breeze */}
        <path
          d="M350 42C355 37.5 360 37.5 364 42C368 37.5 373 37.5 378 42"
          stroke={STROKE}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M510 34C514 30.5 518 30.5 521 34C524 30.5 528 30.5 532 34"
          stroke={STROKE}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 600 140"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="600" height="140" fill="#2E324D" />
      {/* Crescent moon */}
      <path
        d="M500 26C487 28.5 478 39.5 479 52.5C480 66 491.5 76 505.5 75.5C511.5 75.2 517 72.8 521 69C511.5 70 502 63.5 500 53.5C498 43 503.5 32.5 511.5 27.8C507.8 26.2 504 25.5 500 26Z"
        fill="#FBE6A2"
        stroke="#FFF8E7"
        strokeWidth="1.8"
      />
      {/* Twinkling stars */}
      <circle cx="315" cy="34" r="2.5" fill="#FFF8E7" />
      <circle cx="375" cy="24" r="2" fill="#FDE293" />
      <circle cx="428" cy="52" r="2.2" fill="#FFF8E7" />
      <circle cx="558" cy="30" r="2" fill="#FDE293" />
      <path d="M402 28V36M398 32H406" stroke="#FDE293" strokeWidth="1.8" strokeLinecap="round" />
      {/* Cozy night hills */}
      <path
        d="M0 108C130 88 260 96 390 106C470 112 538 96 600 88V140H0V108Z"
        fill="#41486D"
        stroke="#22253A"
        strokeWidth="2"
      />
      {/* Tiny warm glowing cottage */}
      <rect x="425" y="84" width="32" height="28" rx="4" fill="#5D5378" stroke="#22253A" strokeWidth="1.8" />
      <rect x="434" y="92" width="14" height="12" rx="2" fill="#FDE293" />
    </svg>
  );
};
