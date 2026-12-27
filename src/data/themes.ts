import type { FontPairingId, ThemeId } from '../types';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  subtitle: string;
  swatches: [string, string, string, string];
}

export const THEMES: ThemeMeta[] = [
  {
    id: 'pastel-kawaii',
    name: 'Pastel Kawaii',
    subtitle: 'Cream, blush pink, butter yellow & mint',
    swatches: ['#FDF8F2', '#F7B7C8', '#FBE6A2', '#BFE3D8'],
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
  {
    id: 'minimal-mono',
    name: 'Minimal Mono',
    subtitle: 'Hitam Putih ala Notion',
    swatches: ['#FFFFFF', '#F7F7F5', '#E9E9E7', '#191919'],
  },
  {
    id: 'burgundy-rose',
    name: 'Burgundy Rose',
    subtitle: 'Red Burgundy & Blush Pink',
    swatches: ['#FFF8F9', '#F9ECEF', '#F4C2CE', '#7B1E3A'],
  },
  {
    id: 'cloud-blue',
    name: 'Cloud Blue',
    subtitle: 'Biru Pastel & Langit Lembut',
    swatches: ['#F4F9FD', '#E6F1FA', '#D9ECF9', '#4A80A8'],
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
