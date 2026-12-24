import type { BuiltinSticker, StickerCategory } from '../types/creative';

export const STICKER_CATEGORIES: StickerCategory[] = [
  'Cute',
  'Girly',
  'Cozy',
  'Sporty',
  'Elegant',
  'Whimsical',
  'Matcha Strawberry',
  'Floral',
  'Cottagecore',
  'Minimalist',
  'Vintage',
  'Kawaii',
  'Food & Drinks',
  'Travel',
  'Daily Activities',
  'Mood & Emotions',
  'Motivation',
  'Dream & Vision',
  'Goals & Achievements',
  'Islamic',
  'Holidays',
  'Seasonal',
  'Washi Tape',
  'Decorative Elements',
  'Hand-drawn',
  'Arrows & Shapes',
  'Labels & Headers',
];

const INK = '#4A3C39';

function wrapSvg(body: string, viewBox = '0 0 80 80'): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none">${body}</svg>`;
}

export const BUILTIN_STICKERS: BuiltinSticker[] = [
  // Cute
  {
    id: 'st-cute-bear',
    name: 'Honey Bear',
    category: 'Cute',
    tags: ['bear', 'animal', 'pastel', 'cute'],
    svg: wrapSvg(`
      <circle cx="23" cy="24" r="10" fill="#E9C7A7" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="57" cy="24" r="10" fill="#E9C7A7" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="40" cy="44" r="22" fill="#F3D9BE" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="40" cy="49" rx="10" ry="7" fill="#FFF7EE"/>
      <circle cx="31" cy="40" r="2.4" fill="${INK}"/><circle cx="49" cy="40" r="2.4" fill="${INK}"/>
      <ellipse cx="26" cy="46" rx="4" ry="2.2" fill="#F7B7C8"/><ellipse cx="54" cy="46" rx="4" ry="2.2" fill="#F7B7C8"/>
      <ellipse cx="40" cy="46" rx="3" ry="2" fill="${INK}"/>
      <path d="M36 51c2 2 6 2 8 0" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    `),
  },
  {
    id: 'st-cute-bunny',
    name: 'Mochi Bunny',
    category: 'Cute',
    tags: ['rabbit', 'bunny', 'cute'],
    svg: wrapSvg(`
      <rect x="24" y="8" width="11" height="26" rx="5.5" fill="#FFFDF9" stroke="${INK}" stroke-width="2.5"/>
      <rect x="45" y="8" width="11" height="26" rx="5.5" fill="#FFFDF9" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="40" cy="48" r="21" fill="#FFFDF9" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="32" cy="45" r="2.3" fill="${INK}"/><circle cx="48" cy="45" r="2.3" fill="${INK}"/>
      <ellipse cx="26" cy="50" rx="4" ry="2.2" fill="#F7B7C8"/><ellipse cx="54" cy="50" rx="4" ry="2.2" fill="#F7B7C8"/>
      <path d="M37 51c1.5 2 4.5 2 6 0" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    `),
  },
  // Girly
  {
    id: 'st-girly-ribbon',
    name: 'Blush Ribbon Bow',
    category: 'Girly',
    tags: ['ribbon', 'bow', 'pink', 'girly'],
    svg: wrapSvg(`
      <path d="M40 38C25 22 12 24 14 38c2 12 16 10 26 2Z" fill="#FAD2DF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M40 38C55 22 68 24 66 38c-2 12-16 10-26 2Z" fill="#FAD2DF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M35 42L24 64l10-3 6-17" fill="#F7B7C8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M45 42l11 22-10-3-6-17" fill="#F7B7C8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="40" cy="39" r="6" fill="#FCE3EA" stroke="${INK}" stroke-width="2.5"/>
    `),
  },
  // Cozy
  {
    id: 'st-cozy-teacup',
    name: 'Warm Teacup',
    category: 'Cozy',
    tags: ['tea', 'mug', 'warm', 'cozy'],
    svg: wrapSvg(`
      <path d="M30 22c-3-5 3-8 0-13M44 20c-3-5 3-8 0-13" stroke="#B6A39B" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M55 36c8 0 9 13 0 14" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M20 31h36v15c0 11-8 17-18 17s-18-6-18-17V31Z" fill="#FBEAE0" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M15 65c10 4 40 4 50 0" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="32" cy="44" r="2" fill="${INK}"/><circle cx="44" cy="44" r="2" fill="${INK}"/>
      <path d="M35 48c2 2 4 2 6 0" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    `),
  },
  // Sporty
  {
    id: 'st-sporty-bottle',
    name: 'Hydrate Bottle',
    category: 'Sporty',
    tags: ['water', 'fitness', 'sport', 'gym'],
    svg: wrapSvg(`
      <rect x="31" y="10" width="18" height="8" rx="3" fill="#86C7B4" stroke="${INK}" stroke-width="2.5"/>
      <rect x="24" y="18" width="32" height="50" rx="10" fill="#CFE7F8" stroke="${INK}" stroke-width="2.5"/>
      <path d="M24 44h32" stroke="#86C7B4" stroke-width="6"/>
      <path d="M32 30h8M32 36h6" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    `),
  },
  // Elegant
  {
    id: 'st-elegant-pearl',
    name: 'Pearl Heart',
    category: 'Elegant',
    tags: ['elegant', 'pearl', 'heart', 'gold'],
    svg: wrapSvg(`
      <path d="M40 64S14 48 14 29c0-9 7-15 15-15 5 0 9 3 11 7 2-4 6-7 11-7 8 0 15 6 15 15 0 19-26 35-26 35Z" fill="#FFF8F0" stroke="#C49A6C" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="40" cy="34" r="6" fill="#FBE6A2" stroke="#C49A6C" stroke-width="2"/>
    `),
  },
  // Whimsical
  {
    id: 'st-whimsical-cloud',
    name: 'Dreamy Cloud & Stars',
    category: 'Whimsical',
    tags: ['cloud', 'stars', 'dream', 'whimsical'],
    svg: wrapSvg(`
      <path d="M20 52h40c7 0 11-5 11-11 0-6-4-10-10-11-2-9-10-15-19-15-9 0-16 6-18 14-7 1-12 6-12 12 0 6 3 11 8 11Z" fill="#EEF6FB" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="33" cy="39" r="2" fill="${INK}"/><circle cx="47" cy="39" r="2" fill="${INK}"/>
      <path d="M37 43c2 2 4 2 6 0" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <path d="M18 18l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1 2-5Z" fill="#FBE6A2" stroke="${INK}" stroke-width="1.6"/>
    `),
  },
  // Matcha Strawberry
  {
    id: 'st-matcha-cup',
    name: 'Iced Matcha Berry',
    category: 'Matcha Strawberry',
    tags: ['matcha', 'strawberry', 'latte', 'drink'],
    svg: wrapSvg(`
      <path d="M46 10l-4 14" stroke="#E889A2" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M24 24h32l-4 42H28L24 24Z" fill="#C4D6B0" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M26 42h28l-2 24H28l-2-24Z" fill="#F7B7C8"/>
      <path d="M22 24h36" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="40" cy="33" r="4" fill="#FFFDF9"/>
    `),
  },
  {
    id: 'st-strawberry',
    name: 'Sweet Strawberry',
    category: 'Matcha Strawberry',
    tags: ['strawberry', 'berry', 'fruit'],
    svg: wrapSvg(`
      <path d="M21 34c-1-10 8-13 19-13s20 3 19 13c-1 15-10 29-19 31-9-2-18-16-19-31Z" fill="#F79BAE" stroke="${INK}" stroke-width="2.5"/>
      <path d="M27 22c4-5 9-5 13-1 4-4 9-4 13 1-5 3-9 3-13 0-4 3-8 3-13 0Z" fill="#A7D49B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="32" cy="37" r="1.6" fill="#FFF7E2"/><circle cx="47" cy="38" r="1.6" fill="#FFF7E2"/>
      <circle cx="40" cy="46" r="1.6" fill="#FFF7E2"/><circle cx="34" cy="53" r="1.6" fill="#FFF7E2"/>
    `),
  },
  // Floral
  {
    id: 'st-floral-sakura',
    name: 'Sakura Blossom',
    category: 'Floral',
    tags: ['flower', 'sakura', 'cherry blossom', 'floral'],
    svg: wrapSvg(`
      <circle cx="40" cy="20" r="10" fill="#FAD2DF" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="58" cy="33" r="10" fill="#FAD2DF" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="51" cy="54" r="10" fill="#FAD2DF" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="29" cy="54" r="10" fill="#FAD2DF" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="22" cy="33" r="10" fill="#FAD2DF" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="40" cy="40" r="9" fill="#FBE498" stroke="${INK}" stroke-width="2.2"/>
    `),
  },
  // Cottagecore
  {
    id: 'st-cottage-mushroom',
    name: 'Cozy Toadstool',
    category: 'Cottagecore',
    tags: ['mushroom', 'cottagecore', 'forest'],
    svg: wrapSvg(`
      <path d="M33 40h14l3 24H30l3-24Z" fill="#FFF5E6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M16 40c0-16 11-24 24-24s24 8 24 24H16Z" fill="#E889A2" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="30" cy="28" r="4" fill="#FFFDF9"/><circle cx="49" cy="31" r="3.5" fill="#FFFDF9"/><circle cx="41" cy="22" r="2.8" fill="#FFFDF9"/>
    `),
  },
  // Minimalist
  {
    id: 'st-min-check',
    name: 'Minimal Circle Check',
    category: 'Minimalist',
    tags: ['minimalist', 'check', 'done'],
    svg: wrapSvg(`
      <circle cx="40" cy="40" r="25" fill="#FAF7EE" stroke="${INK}" stroke-width="2.4"/>
      <path d="M29 41l7 7 15-16" stroke="#729765" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  // Vintage
  {
    id: 'st-vintage-stamp',
    name: 'Postage Stamp',
    category: 'Vintage',
    tags: ['vintage', 'stamp', 'mail', 'letter'],
    svg: wrapSvg(`
      <rect x="14" y="14" width="52" height="52" rx="4" fill="#FBF6F0" stroke="#8B5E3C" stroke-width="2.4" stroke-dasharray="4 3"/>
      <rect x="21" y="21" width="38" height="38" rx="3" fill="#F5E2D2" stroke="#8B5E3C" stroke-width="1.8"/>
      <path d="M40 31c3-4 9-3 9 2 0 6-9 12-9 12s-9-6-9-12c0-5 6-6 9-2Z" fill="#D97B8F"/>
    `),
  },
  // Kawaii
  {
    id: 'st-kawaii-milk',
    name: 'Strawberry Milk',
    category: 'Kawaii',
    tags: ['milk', 'kawaii', 'carton', 'drink'],
    svg: wrapSvg(`
      <path d="M26 24l14-10 14 10v40H26V24Z" fill="#FFFDF9" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M26 24h28" stroke="${INK}" stroke-width="2.4"/>
      <rect x="26" y="42" width="28" height="22" fill="#FAD2DF"/>
      <circle cx="35" cy="34" r="2" fill="${INK}"/><circle cx="45" cy="34" r="2" fill="${INK}"/>
      <path d="M38 37c1.5 1.5 2.5 1.5 4 0" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    `),
  },
  // Food & Drinks
  {
    id: 'st-food-bread',
    name: 'Shokupan Toast',
    category: 'Food & Drinks',
    tags: ['bread', 'toast', 'breakfast', 'food'],
    svg: wrapSvg(`
      <path d="M18 36c-5-8 0-18 22-18s27 10 22 18v22c0 3-2 5-5 5H23c-3 0-5-2-5-5V36Z" fill="#F5D3A6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M24 37c-3-6 0-13 16-13s19 7 16 13v20H24V37Z" fill="#FFF6E6"/>
      <circle cx="34" cy="42" r="2" fill="${INK}"/><circle cx="46" cy="42" r="2" fill="${INK}"/>
      <path d="M38 46c1.5 1.5 2.5 1.5 4 0" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    `),
  },
  // Travel
  {
    id: 'st-travel-plane',
    name: 'Paper Airplane',
    category: 'Travel',
    tags: ['travel', 'plane', 'trip', 'flight'],
    svg: wrapSvg(`
      <path d="M12 40l54-22-18 46-12-16-24-8Z" fill="#CFE7F8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M66 18L36 48" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    `),
  },
  // Daily Activities
  {
    id: 'st-daily-book',
    name: 'Open Journal',
    category: 'Daily Activities',
    tags: ['book', 'study', 'read', 'journal'],
    svg: wrapSvg(`
      <path d="M14 22c9-3 18-1 26 4 8-5 17-7 26-4v36c-9-3-18-1-26 4-8-5-17-7-26-4V22Z" fill="#FFFDF8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M40 26v36" stroke="${INK}" stroke-width="2.2"/>
      <path d="M20 33h12M20 41h12M48 33h12M48 41h12" stroke="#E889A2" stroke-width="2.2" stroke-linecap="round"/>
    `),
  },
  // Mood & Emotions
  {
    id: 'st-mood-happy',
    name: 'Happy Sunbeam',
    category: 'Mood & Emotions',
    tags: ['happy', 'mood', 'smile', 'sun'],
    svg: wrapSvg(`
      <circle cx="40" cy="40" r="18" fill="#FBE6A2" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="33" cy="38" r="2.2" fill="${INK}"/><circle cx="47" cy="38" r="2.2" fill="${INK}"/>
      <path d="M34 45c3 4 9 4 12 0" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M40 10v6M40 64v6M10 40h6M64 40h6M19 19l4 4M57 57l4 4M61 19l-4 4M23 57l-4 4" stroke="#E8B84B" stroke-width="2.6" stroke-linecap="round"/>
    `),
  },
  // Motivation
  {
    id: 'st-motiv-sparkle',
    name: 'You Got This Star',
    category: 'Motivation',
    tags: ['star', 'motivation', 'encourage', 'sparkle'],
    svg: wrapSvg(`
      <path d="M40 10l7 19 20 2-15 13 4 20-16-11-16 11 4-20-15-13 20-2 7-19Z" fill="#FBE6A2" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="34" cy="37" r="2" fill="${INK}"/><circle cx="46" cy="37" r="2" fill="${INK}"/>
      <path d="M37 42c2 2 4 2 6 0" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    `),
  },
  // Dream & Vision
  {
    id: 'st-dream-moon',
    name: 'Crescent Dream',
    category: 'Dream & Vision',
    tags: ['moon', 'dream', 'vision', 'night'],
    svg: wrapSvg(`
      <path d="M48 16c-13 2-22 14-20 28 2 12 13 21 26 20-9 5-22 3-30-6-9-10-8-26 2-35 6-5 14-8 22-7Z" fill="#FBE6A2" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="56" cy="28" r="3" fill="#DCD4F5" stroke="${INK}" stroke-width="1.8"/>
    `),
  },
  // Goals & Achievements
  {
    id: 'st-goals-trophy',
    name: 'Pastel Trophy',
    category: 'Goals & Achievements',
    tags: ['goal', 'trophy', 'win', 'achievement'],
    svg: wrapSvg(`
      <path d="M24 18h32v14c0 10-7 17-16 17s-16-7-16-17V18Z" fill="#FBE6A2" stroke="${INK}" stroke-width="2.5"/>
      <path d="M24 22h-8c0 9 3 13 8 14M56 22h8c0 9-3 13-8 14" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M40 49v10M29 62h22" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    `),
  },
  // Islamic
  {
    id: 'st-islamic-lantern',
    name: 'Ramadan Lantern',
    category: 'Islamic',
    tags: ['islamic', 'lantern', 'ramadan', 'eid', 'crescent'],
    svg: wrapSvg(`
      <path d="M40 8v7" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M28 22h24l4 10v22l-4 6H28l-4-6V32l4-10Z" fill="#FBE6A2" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="33" y="31" width="14" height="20" rx="4" fill="#FFFDF8" stroke="${INK}" stroke-width="2"/>
      <path d="M30 62h20" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    `),
  },
  // Holidays
  {
    id: 'st-holiday-gift',
    name: 'Festive Gift Box',
    category: 'Holidays',
    tags: ['holiday', 'gift', 'birthday', 'present'],
    svg: wrapSvg(`
      <rect x="16" y="30" width="48" height="34" rx="4" fill="#FAD2DF" stroke="${INK}" stroke-width="2.5"/>
      <rect x="13" y="22" width="54" height="10" rx="3" fill="#F7B7C8" stroke="${INK}" stroke-width="2.5"/>
      <path d="M40 22v42" stroke="#FFFDF9" stroke-width="6"/>
      <path d="M40 22c-6-9-15-6-12 0M40 22c6-9 15-6 12 0" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
    `),
  },
  // Seasonal
  {
    id: 'st-seasonal-leaf',
    name: 'Autumn Leaf',
    category: 'Seasonal',
    tags: ['autumn', 'leaf', 'seasonal', 'spring'],
    svg: wrapSvg(`
      <path d="M40 12c16 8 22 22 14 36-5 8-14 10-14 10s-9-2-14-10C18 34 24 20 40 12Z" fill="#E8B4A0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M40 22v44" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    `),
  },
  // Washi Tape
  {
    id: 'st-washi-pink',
    name: 'Polka Washi Strip',
    category: 'Washi Tape',
    tags: ['washi', 'tape', 'strip', 'pink'],
    svg: wrapSvg(
      `<path d="M6 12h108l-4 14 4 14H6l4-14-4-14Z" fill="#FAD2DF" stroke="${INK}" stroke-width="2"/>
       <circle cx="26" cy="26" r="3" fill="#FFFDF9"/><circle cx="48" cy="26" r="3" fill="#FFFDF9"/>
       <circle cx="70" cy="26" r="3" fill="#FFFDF9"/><circle cx="92" cy="26" r="3" fill="#FFFDF9"/>`,
      '0 0 120 52',
    ),
  },
  // Decorative Elements
  {
    id: 'st-decor-hearts',
    name: 'Floating Hearts',
    category: 'Decorative Elements',
    tags: ['hearts', 'decor', 'love'],
    svg: wrapSvg(`
      <path d="M32 54S14 42 14 29c0-6 4-10 9-10 4 0 7 2 9 5 2-3 5-5 9-5 5 0 9 4 9 10 0 13-18 25-18 25Z" fill="#F7B7C8" stroke="${INK}" stroke-width="2.3"/>
      <path d="M58 34s-8-5-8-11c0-3 2-5 4-5 2 0 3 1 4 3 1-2 2-3 4-3 2 0 4 2 4 5 0 6-8 11-8 11Z" fill="#FBE6A2" stroke="${INK}" stroke-width="2"/>
    `),
  },
  // Hand-drawn
  {
    id: 'st-hand-plant',
    name: 'Potted Sprout',
    category: 'Hand-drawn',
    tags: ['plant', 'sprout', 'hand-drawn', 'pot'],
    svg: wrapSvg(`
      <path d="M25 42h30l-4 22H29l-4-22Z" fill="#E8B4A0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M40 42V24" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M40 30c-9 0-14-6-13-13 7 0 12 5 13 13Z" fill="#B8D4BE" stroke="${INK}" stroke-width="2.2"/>
      <path d="M40 26c9 0 14-6 13-13-7 0-12 5-13 13Z" fill="#9CC4A6" stroke="${INK}" stroke-width="2.2"/>
    `),
  },
  // Arrows & Shapes
  {
    id: 'st-arrow-curved',
    name: 'Doodle Arrow',
    category: 'Arrows & Shapes',
    tags: ['arrow', 'pointer', 'shape'],
    svg: wrapSvg(`
      <path d="M16 52c8-20 26-26 46-22" stroke="#E889A2" stroke-width="4" stroke-linecap="round"/>
      <path d="M52 20l12 10-12 9" stroke="#E889A2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    `),
  },
  // Labels & Headers
  {
    id: 'st-label-today',
    name: 'Pastel Memo Tag',
    category: 'Labels & Headers',
    tags: ['label', 'header', 'tag', 'banner'],
    svg: wrapSvg(
      `<rect x="8" y="10" width="104" height="32" rx="14" fill="#FBE6A2" stroke="${INK}" stroke-width="2.2"/>
       <text x="60" y="31" text-anchor="middle" font-family="Nunito, sans-serif" font-size="14" font-weight="800" fill="${INK}">TODAY</text>`,
      '0 0 120 52',
    ),
  },
];
