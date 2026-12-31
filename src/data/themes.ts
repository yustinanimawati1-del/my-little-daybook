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
    subtitle: 'Strawberry pink & mint teal',
    swatches: ['#FDF8F2', '#E86F91', '#4FB299', '#FBE6A2'],
  },
  {
    id: 'sakura-garden',
    name: 'Sakura Garden',
    subtitle: 'Sakura rose & matcha leaf green',
    swatches: ['#FFF8F8', '#DE6484', '#5F9E6E', '#EBF5ED'],
  },
  {
    id: 'matcha-days',
    name: 'Matcha Days',
    subtitle: 'Matcha green & warm honey caramel',
    swatches: ['#F9F8EF', '#5E8B52', '#D4944A', '#F7EFDE'],
  },
  {
    id: 'creamy-cafe',
    name: 'Creamy Cafe',
    subtitle: 'Espresso cocoa & dusty berry rose',
    swatches: ['#FBF6EE', '#9C5B34', '#D9777F', '#FAECEA'],
  },
  {
    id: 'minimal-mono',
    name: 'Minimal Mono',
    subtitle: 'Hitam & Putih Bersih ala Notion',
    swatches: ['#FFFFFF', '#191919', '#E9E9E7', '#6B7280'],
  },
  {
    id: 'burgundy-rose',
    name: 'Burgundy Rose',
    subtitle: 'Red Burgundy & Blush Pink',
    swatches: ['#FFF8F9', '#7B1E3A', '#F4C2CE', '#E07A96'],
  },
  {
    id: 'cloud-blue',
    name: 'Cloud Blue',
    subtitle: 'Biru Langit & Persik Hangat',
    swatches: ['#F4F9FD', '#3C78A8', '#DF8E63', '#D9ECF9'],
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
  {
    id: 'cormorant-plusjakarta',
    name: 'Cormorant Garamond & Plus Jakarta',
    handwrittenFont: 'Cormorant Garamond',
    bodyFont: 'Plus Jakarta Sans',
    description: 'Editorial elegant serif headings with clean aesthetic sans',
  },
  {
    id: 'playfair-poppins',
    name: 'Playfair Display & Poppins',
    handwrittenFont: 'Playfair Display',
    bodyFont: 'Poppins',
    description: 'Classic luxury stationery serif with soft geometric body',
  },
];
