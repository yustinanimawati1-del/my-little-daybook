import type { FontPairingId, ThemeId } from '../types';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  subtitle: string;
  swatches: [string, string, string, string];
}

export const THEMES: ThemeMeta[] = [
  {
    id: 'cozy-bakery-bear',
    name: 'Cozy Bakery & Bear',
    subtitle: 'Warm bread cream, soft caramel, strawberry pink & warm cocoa',
    swatches: ['#FCF6EC', '#FFFDF8', '#C89B6E', '#F4B6C2'],
  },
  {
    id: 'sakura-garden',
    name: 'Sakura Garden',
    subtitle: 'Sakura pink, ivory, muted rose & soft green',
    swatches: ['#FFF9F8', '#F4A6B8', '#D97B8F', '#B8D4BE'],
  },
  {
    id: 'matcha-days',
    name: 'Matcha Days',
    subtitle: 'Matcha green, sage, cream & warm olive',
    swatches: ['#FAF7EE', '#88A97C', '#C4D6B0', '#D9C7A3'],
  },
  {
    id: 'creamy-cafe',
    name: 'Creamy Cafe',
    subtitle: 'Milk tea beige, caramel, cocoa & dusty peach',
    swatches: ['#FBF6F0', '#D4A373', '#8B5E3C', '#E8B4A0'],
  },
];

export interface FontPairingMeta {
  id: FontPairingId;
  name: string;
  handwrittenFont: string;
  bodyFont: string;
  description: string;
}

export const FONT_PAIRINGS: FontPairingMeta[] = [
  {
    id: 'caveat-nunito',
    name: 'Caveat & Nunito',
    handwrittenFont: 'Caveat',
    bodyFont: 'Nunito',
    description: 'Breezy brush script with soft rounded letters',
  },
  {
    id: 'patrick-quicksand',
    name: 'Patrick Hand & Quicksand',
    handwrittenFont: 'Patrick Hand',
    bodyFont: 'Quicksand',
    description: 'Neat pen handwriting with airy geometric curves',
  },
  {
    id: 'kalam-dmsans',
    name: 'Kalam & DM Sans',
    handwrittenFont: 'Kalam',
    bodyFont: 'DM Sans',
    description: 'Warm ink marker headings with crisp modern text',
  },
];
