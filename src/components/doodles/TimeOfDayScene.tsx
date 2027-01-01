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
        viewBox="0 0 120 72"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="116" height="68" rx="16" fill="#FFF3DF" stroke={STROKE} strokeWidth="2" />
        {/* Soft horizon hills */}
        <path d="M2 54C24 44 46 46 68 53C86 58 104 52 118 47V70H2V54Z" fill="#DCEFE2" stroke={STROKE} strokeWidth="1.8" />
        {/* Rising sun */}
        <circle cx="42" cy="40" r="13" fill="#FDE293" stroke={STROKE} strokeWidth="2" />
        <path d="M42 21V17M27 27L24 24M57 27L60 24M23 40H19" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        {/* Fluffy cloud */}
        <path d="M72 30C72 26.5 75 24 78.5 24C80 21.5 83 20 86 20C90.5 20 94 23 94.5 27C97.5 27.5 99.5 29.8 99.5 32.5C99.5 35.5 97 38 93.8 38H76.5C74 38 72 35.8 72 33.2V30Z" fill="#FFFDF9" stroke={STROKE} strokeWidth="1.8" />
        {/* Morning teacup */}
        <path d="M76 48H94V55C94 58.5 90.5 61 85 61C79.5 61 76 58.5 76 55V48Z" fill="#F7C9D4" stroke={STROKE} strokeWidth="1.8" />
        <path d="M94 50H97C98.7 50 100 51.3 100 53C100 54.7 98.7 56 97 56H94" stroke={STROKE} strokeWidth="1.8" />
        <path d="M82 44C82 42 84 41.5 84 39.5M88 44C88 42 90 41.5 90 39.5" stroke={STROKE} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (period === 'noon') {
    return (
      <svg
        viewBox="0 0 120 72"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="116" height="68" rx="16" fill="#E8F4FC" stroke={STROKE} strokeWidth="2" />
        {/* Cheerful midday sun */}
        <circle cx="88" cy="24" r="10.5" fill="#FDE293" stroke={STROKE} strokeWidth="2" />
        <path d="M88 9V6M88 42V39M73 24H70M106 24H103M77 13L75 11M101 37L99 35M99 13L101 11M75 37L77 35" stroke={STROKE} strokeWidth="1.7" strokeLinecap="round" />
        {/* Fluffy clouds */}
        <path d="M19 31C19 27.5 22 25 25.5 25C27 22 30 20 33.5 20C38 20 41.8 23.2 42.2 27.5C45 28 47 30.2 47 33C47 36 44.5 38.5 41.5 38.5H23.5C21 38.5 19 36.4 19 33.8V31Z" fill="#FFFDF9" stroke={STROKE} strokeWidth="1.8" />
        {/* Green meadow */}
        <path d="M2 53C28 46 58 49 86 52C98 53.5 109 51 118 48V70H2V53Z" fill="#CFEAD6" stroke={STROKE} strokeWidth="1.8" />
        {/* Little daisy flower */}
        <path d="M35 58V47" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="35" cy="44" r="4" fill="#F7B7C8" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="35" cy="44" r="1.6" fill="#FBE6A2" />
      </svg>
    );
  }

  if (period === 'afternoon') {
    return (
      <svg
        viewBox="0 0 120 72"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="116" height="68" rx="16" fill="#FCE5D8" stroke={STROKE} strokeWidth="2" />
        {/* Warm sunset band */}
        <path d="M2 38H118V70H2V38Z" fill="#FAD2CE" opacity="0.55" />
        {/* Setting sun */}
        <circle cx="60" cy="46" r="14" fill="#F8B88B" stroke={STROKE} strokeWidth="2" />
        {/* Gentle hills */}
        <path d="M2 52C26 44 48 51 74 52C92 53 106 47 118 45V70H2V52Z" fill="#E6D5EA" stroke={STROKE} strokeWidth="1.8" />
        {/* Little birds / breeze */}
        <path d="M26 24C29 21.5 32 21.5 34 24C36 21.5 39 21.5 42 24" stroke={STROKE} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M82 20C84.5 18 87 18 88.5 20C90 18 92.5 18 95 20" stroke={STROKE} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 72"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="116" height="68" rx="16" fill="#2E324D" stroke={STROKE} strokeWidth="2" />
      {/* Crescent moon */}
      <path
        d="M84 15C77.5 16.2 73 21.8 73.5 28.5C74 35.5 80 40.8 87 40.5C90.2 40.3 93 39 95 37C90 37.5 85 34 84 28.8C83 23.5 85.8 18.2 90 15.8C88 15 86 14.7 84 15Z"
        fill="#FBE6A2"
        stroke="#FFF8E7"
        strokeWidth="1.5"
      />
      {/* Twinkling stars */}
      <circle cx="26" cy="20" r="1.7" fill="#FFF8E7" />
      <circle cx="48" cy="14" r="1.3" fill="#FDE293" />
      <circle cx="38" cy="30" r="1.4" fill="#FFF8E7" />
      <path d="M58 23V28M55.5 25.5H60.5" stroke="#FDE293" strokeWidth="1.5" strokeLinecap="round" />
      {/* Cozy night hills */}
      <path d="M2 55C26 47 52 50 78 55C94 58 107 53 118 49V70H2V55Z" fill="#41486D" stroke="#22253A" strokeWidth="1.6" />
      {/* Tiny warm glowing window */}
      <rect x="24" y="45" width="16" height="15" rx="3" fill="#5D5378" stroke="#22253A" strokeWidth="1.5" />
      <rect x="28.5" y="49.5" width="7" height="6" rx="1.5" fill="#FDE293" />
    </svg>
  );
};
