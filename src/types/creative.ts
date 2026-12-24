import type { NavSection } from './index';

export type PhotoFrameStyle =
  | 'none'
  | 'polaroid'
  | 'vintage'
  | 'film-strip'
  | 'heart'
  | 'flower'
  | 'rounded'
  | 'scrapbook'
  | 'washi-tape'
  | 'postcard'
  | 'minimalist'
  | 'hand-drawn';

export interface PhotoCropRect {
  x: number; // 0..100 %
  y: number; // 0..100 %
  w: number; // 10..100 %
  h: number; // 10..100 %
}

export interface PhotoAsset {
  id: string;
  name: string;
  dataUrl: string;
  caption: string;
  date: string;
  notes: string;
  category: string;
  collectionId?: string;
  favorite: boolean;
  frameStyle: PhotoFrameStyle;
  frameColor: string;
  frameBg: string;
  borderWidth: number;
  createdAt: string;
  updatedAt: string;
}

export type StickerCategory =
  | 'Cute'
  | 'Girly'
  | 'Cozy'
  | 'Sporty'
  | 'Elegant'
  | 'Whimsical'
  | 'Matcha Strawberry'
  | 'Floral'
  | 'Cottagecore'
  | 'Minimalist'
  | 'Vintage'
  | 'Kawaii'
  | 'Food & Drinks'
  | 'Travel'
  | 'Daily Activities'
  | 'Mood & Emotions'
  | 'Motivation'
  | 'Dream & Vision'
  | 'Goals & Achievements'
  | 'Islamic'
  | 'Holidays'
  | 'Seasonal'
  | 'Washi Tape'
  | 'Decorative Elements'
  | 'Hand-drawn'
  | 'Arrows & Shapes'
  | 'Labels & Headers';

export interface BuiltinSticker {
  id: string;
  name: string;
  category: StickerCategory;
  tags: string[];
  svg: string;
}

export interface CustomSticker {
  id: string;
  name: string;
  category: StickerCategory | string;
  dataUrl: string;
  outlineColor: string;
  outlineWidth: number;
  shadow: boolean;
  favorite: boolean;
  collectionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CanvasElement {
  id: string;
  kind: 'sticker' | 'photo' | 'text' | 'drawing';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  zIndex: number;
  locked: boolean;
  flipX?: boolean;
  flipY?: boolean;
  // Sticker fields
  stickerId?: string;
  src?: string;
  label?: string;
  isCustomSticker?: boolean;
  // Photo fields
  photoId?: string;
  caption?: string;
  date?: string;
  notes?: string;
  frameStyle?: PhotoFrameStyle;
  frameColor?: string;
  frameBg?: string;
  borderWidth?: number;
  crop?: PhotoCropRect;
  // Text fields
  text?: string;
  textColor?: string;
  fontSize?: number;
  fontFamily?: 'hand' | 'round' | 'body';
  // Drawing fields
  pathData?: string;
  strokeColor?: string;
  strokeWidth?: number;
}

export interface CollectionFolder {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface TrashItem {
  id: string;
  type: 'photo' | 'sticker' | 'note' | 'goal' | 'task';
  title: string;
  previewUrl?: string;
  payload: unknown;
  deletedAt: string;
}

export interface CreativeWorkspaceData {
  photos: PhotoAsset[];
  customStickers: CustomSticker[];
  collections: CollectionFolder[];
  favoriteStickerIds: string[];
  recentlyUsedStickerIds: string[];
  canvasByPage: Partial<Record<NavSection, CanvasElement[]>>;
  trash: TrashItem[];
  updatedAt: string;
}

export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface StorageUsageInfo {
  usedBytes: number;
  quotaBytes: number;
}
