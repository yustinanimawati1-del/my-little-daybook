export interface BookStampDef {
  id: string;
  labelId: string;
  labelEn: string;
  svg: string;
}

export const STAMP_INK_COLORS = [
  { id: 'cocoa', labelId: 'Cokelat', labelEn: 'Cocoa', hex: '#5C4033' },
  { id: 'burgundy', labelId: 'Burgundy', labelEn: 'Burgundy', hex: '#7B1E3A' },
  { id: 'navy', labelId: 'Biru Tinta', labelEn: 'Navy', hex: '#2B4C7E' },
  { id: 'matcha', labelId: 'Matcha', labelEn: 'Matcha', hex: '#4E6E58' },
  { id: 'rose', labelId: 'Rose', labelEn: 'Rose', hex: '#B85C75' },
];

function stampSvg(body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

export const BOOK_STAMPS: BookStampDef[] = [
  {
    id: 'stamp-good-day',
    labelId: 'Hari Baik',
    labelEn: 'Good Day',
    svg: stampSvg(`
      <circle cx="48" cy="48" r="38" stroke-width="3" stroke-dasharray="4 3"/>
      <circle cx="48" cy="48" r="31" stroke-width="1.8"/>
      <path d="M48 24l3.5 7 7.5 1-5.5 5.2 1.3 7.5L48 41l-6.8 3.7 1.3-7.5-5.5-5.2 7.5-1z" stroke-width="2.2"/>
      <text x="48" y="61" text-anchor="middle" fill="currentColor" stroke="none" font-size="10.5" font-weight="700" font-family="serif" letter-spacing="1">GOOD DAY</text>
    `),
  },
  {
    id: 'stamp-postmark',
    labelId: 'Cap Pos',
    labelEn: 'Postmark',
    svg: stampSvg(`
      <rect x="10" y="20" width="76" height="56" rx="4" stroke-width="2.6" stroke-dasharray="5 3"/>
      <rect x="16" y="26" width="64" height="44" rx="2" stroke-width="1.6"/>
      <path d="M24 38h20M24 46h14M24 54h18" stroke-width="2.2"/>
      <circle cx="63" cy="48" r="11" stroke-width="2"/>
      <path d="M55 48c3-3 13-3 16 0" stroke-width="1.5"/>
    `),
  },
  {
    id: 'stamp-with-love',
    labelId: 'Penuh Cinta',
    labelEn: 'With Love',
    svg: stampSvg(`
      <circle cx="48" cy="48" r="36" stroke-width="2.8"/>
      <path d="M48 63s-17-10.5-17-22a9.5 9.5 0 0 1 17-5.8A9.5 9.5 0 0 1 65 41c0 11.5-17 22-17 22z" stroke-width="2.6"/>
      <text x="48" y="75" text-anchor="middle" fill="currentColor" stroke="none" font-size="8.5" font-weight="700" font-family="serif" letter-spacing="1.2">WITH LOVE</text>
    `),
  },
  {
    id: 'stamp-coffee-time',
    labelId: 'Waktu Ngopi',
    labelEn: 'Coffee Time',
    svg: stampSvg(`
      <circle cx="48" cy="48" r="37" stroke-width="2.5" stroke-dasharray="3 3"/>
      <path d="M31 44h26v14a13 13 0 0 1-26 0V44z" stroke-width="2.4"/>
      <path d="M57 47h5a5 5 0 0 1 0 10h-5" stroke-width="2.2"/>
      <path d="M38 35c0-3 3-4 3-7M46 35c0-3 3-4 3-7M54 35c0-3 3-4 3-7" stroke-width="2"/>
      <path d="M27 72h42" stroke-width="2"/>
    `),
  },
  {
    id: 'stamp-memory-kept',
    labelId: 'Kenangan',
    labelEn: 'Memory Kept',
    svg: stampSvg(`
      <rect x="12" y="24" width="72" height="48" rx="10" stroke-width="2.6"/>
      <rect x="18" y="30" width="60" height="36" rx="6" stroke-width="1.4" stroke-dasharray="3 2"/>
      <text x="48" y="47" text-anchor="middle" fill="currentColor" stroke="none" font-size="10" font-weight="700" font-family="serif" letter-spacing="1.4">MEMORY</text>
      <text x="48" y="59" text-anchor="middle" fill="currentColor" stroke="none" font-size="9" font-weight="700" font-family="serif" letter-spacing="1.8">KEPT</text>
    `),
  },
  {
    id: 'stamp-blooming',
    labelId: 'Mekar',
    labelEn: 'Blooming',
    svg: stampSvg(`
      <circle cx="48" cy="48" r="36" stroke-width="2.4"/>
      <circle cx="48" cy="42" r="5" stroke-width="2.2"/>
      <circle cx="48" cy="30" r="6" stroke-width="2"/>
      <circle cx="59" cy="38" r="6" stroke-width="2"/>
      <circle cx="55" cy="51" r="6" stroke-width="2"/>
      <circle cx="41" cy="51" r="6" stroke-width="2"/>
      <circle cx="37" cy="38" r="6" stroke-width="2"/>
      <path d="M48 56v15" stroke-width="2.2"/>
    `),
  },
  {
    id: 'stamp-cozy-read',
    labelId: 'Baca Buku',
    labelEn: 'Cozy Read',
    svg: stampSvg(`
      <circle cx="48" cy="48" r="37" stroke-width="2.6"/>
      <path d="M26 36c8-3 16-1 22 4 6-5 14-7 22-4v26c-8-3-16-1-22 4-6-5-14-7-22-4V36z" stroke-width="2.4"/>
      <path d="M48 40v26" stroke-width="2"/>
    `),
  },
  {
    id: 'stamp-moon-stars',
    labelId: 'Malam Tenang',
    labelEn: 'Moon & Stars',
    svg: stampSvg(`
      <circle cx="48" cy="48" r="36" stroke-width="2.5" stroke-dasharray="4 2"/>
      <path d="M55 31a16 16 0 1 0 10 26 13 13 0 1 1-10-26z" stroke-width="2.4"/>
      <path d="M62 32v6M59 35h6M32 30v4M30 32h4" stroke-width="2"/>
    `),
  },
  {
    id: 'stamp-paw',
    labelId: 'Jejak Lucu',
    labelEn: 'Paw Print',
    svg: stampSvg(`
      <ellipse cx="48" cy="57" rx="14" ry="11" stroke-width="2.5"/>
      <circle cx="30" cy="42" r="5" stroke-width="2.3"/>
      <circle cx="42" cy="33" r="5" stroke-width="2.3"/>
      <circle cx="55" cy="33" r="5" stroke-width="2.3"/>
      <circle cx="66" cy="42" r="5" stroke-width="2.3"/>
    `),
  },
  {
    id: 'stamp-checked',
    labelId: 'Selesai',
    labelEn: 'Checked',
    svg: stampSvg(`
      <rect x="14" y="26" width="68" height="44" rx="8" stroke-width="3"/>
      <path d="M26 48l7 7 14-14" stroke-width="3"/>
      <text x="64" y="52" text-anchor="middle" fill="currentColor" stroke="none" font-size="11" font-weight="800" font-family="sans-serif">OK!</text>
    `),
  },
];
