import React from 'react';

export interface BuiltInStickerDef {
  id: string;
  label: string;
  idLabel: string;
}

export const BUILT_IN_STICKERS: BuiltInStickerDef[] = [
  { id: 'star', label: 'Gold Star', idLabel: 'Bintang' },
  { id: 'heart', label: 'Blush Heart', idLabel: 'Hati' },
  { id: 'flower', label: 'Sakura', idLabel: 'Sakura' },
  { id: 'teacup', label: 'Matcha Cup', idLabel: 'Teh Matcha' },
  { id: 'strawberry', label: 'Strawberry', idLabel: 'Stroberi' },
  { id: 'cloud', label: 'Cozy Cloud', idLabel: 'Awan' },
  { id: 'sparkle', label: 'Sparkles', idLabel: 'Kilau' },
  { id: 'ribbon', label: 'Ribbon Bow', idLabel: 'Pita' },
];

export const BuiltInStickerSvg: React.FC<{
  stickerId?: string;
  className?: string;
}> = ({ stickerId = 'star', className = 'h-full w-full' }) => {
  switch (stickerId) {
    case 'heart':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <path
            d="M40 66C40 66 13 48.5 13 28.5C13 19.8 19.8 13.5 27.8 13.5C33.1 13.5 37.6 16.4 40 20.6C42.4 16.4 46.9 13.5 52.2 13.5C60.2 13.5 67 19.8 67 28.5C67 48.5 40 66 40 66Z"
            fill="#F9A8BE"
            stroke="#5C4033"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M23 25C24.5 21 28 19 31.5 19.5"
            stroke="#FFFDF8"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <g stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round">
            <circle cx="40" cy="21" r="11" fill="#FCDCE4" />
            <circle cx="58" cy="34" r="11" fill="#FCDCE4" />
            <circle cx="51" cy="55" r="11" fill="#FCDCE4" />
            <circle cx="29" cy="55" r="11" fill="#FCDCE4" />
            <circle cx="22" cy="34" r="11" fill="#FCDCE4" />
            <circle cx="40" cy="40" r="9.5" fill="#FBE6A2" />
          </g>
          <circle cx="37" cy="39" r="1.4" fill="#5C4033" />
          <circle cx="43" cy="39" r="1.4" fill="#5C4033" />
          <path d="M38 42.5Q40 44.5 42 42.5" stroke="#5C4033" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'teacup':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <path d="M31 19C31 16 34 14 34 11" stroke="#A4958A" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M41 18C41 15 44 13 44 10" stroke="#A4958A" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M54 34H60C64 34 66 37 66 41C66 45 63 48 59 48H53"
            stroke="#5C4033"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M19 30H55V45C55 55 48 61 37 61C26 61 19 55 19 45V30Z"
            fill="#FFFDF8"
            stroke="#5C4033"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <ellipse cx="37" cy="30" rx="18" ry="4.5" fill="#CBE4C4" stroke="#5C4033" strokeWidth="2.4" />
          <circle cx="32" cy="44" r="1.6" fill="#5C4033" />
          <circle cx="42" cy="44" r="1.6" fill="#5C4033" />
          <path d="M35 47.5Q37 49.5 39 47.5" stroke="#5C4033" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <path
            d="M40 65C26 65 18 50 20 35C22 25 31 22 40 22C49 22 58 25 60 35C62 50 54 65 40 65Z"
            fill="#F48B9F"
            stroke="#5C4033"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M27 24C31 18 36 17 40 21C44 17 49 18 53 24C48 26 44 25 40 23C36 25 32 26 27 24Z"
            fill="#95C9A2"
            stroke="#5C4033"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="36" r="1.6" fill="#FFFDF8" />
          <circle cx="48" cy="36" r="1.6" fill="#FFFDF8" />
          <circle cx="40" cy="45" r="1.6" fill="#FFFDF8" />
          <circle cx="33" cy="52" r="1.6" fill="#FFFDF8" />
          <circle cx="47" cy="52" r="1.6" fill="#FFFDF8" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <path
            d="M23 56H57C63.5 56 68 51.5 68 45.5C68 40 64 35.8 58.6 35.1C57 26.5 49.5 20.5 40.5 20.5C32.2 20.5 25.2 25.8 22.8 33.4C16.8 34.4 12.5 39.2 12.5 45.2C12.5 51.3 17.2 56 23 56Z"
            fill="#E3F2FD"
            stroke="#5C4033"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="34" cy="42" r="1.7" fill="#5C4033" />
          <circle cx="46" cy="42" r="1.7" fill="#5C4033" />
          <path d="M38 45.5Q40 47.5 42 45.5" stroke="#5C4033" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <path
            d="M37 12L42 29L59 34L42 39L37 56L32 39L15 34L32 29L37 12Z"
            fill="#FDE68A"
            stroke="#5C4033"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M59 46L61.5 53.5L69 56L61.5 58.5L59 66L56.5 58.5L49 56L56.5 53.5L59 46Z"
            fill="#F9A8D4"
            stroke="#5C4033"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ribbon':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <path
            d="M37 40L22 61L31 59L39 43"
            fill="#FBCFE8"
            stroke="#5C4033"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M43 40L58 61L49 59L41 43"
            fill="#FBCFE8"
            stroke="#5C4033"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M38 37C25 23 14 27 16 39C18 48 29 47 38 40Z"
            fill="#F9A8D4"
            stroke="#5C4033"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M42 37C55 23 66 27 64 39C62 48 51 47 42 40Z"
            fill="#F9A8D4"
            stroke="#5C4033"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="39" r="5.5" fill="#FDE68A" stroke="#5C4033" strokeWidth="2.5" />
        </svg>
      );
    case 'star':
    default:
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <path
            d="M40 12L47.8 28.4L65.8 30.8L52.6 43.3L55.9 61.2L40 52.5L24.1 61.2L27.4 43.3L14.2 30.8L32.2 28.4L40 12Z"
            fill="#FDE68A"
            stroke="#5C4033"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="35.5" cy="39" r="1.5" fill="#5C4033" />
          <circle cx="44.5" cy="39" r="1.5" fill="#5C4033" />
          <path d="M38 42.5Q40 44.5 42 42.5" stroke="#5C4033" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
  }
};
