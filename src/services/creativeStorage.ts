import type { CreativeWorkspaceData, StorageUsageInfo } from '../types/creative';

const DB_NAME = 'my-little-daybook-db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';

function openCreativeDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Could not open IndexedDB.'));
  });
}

export function createEmptyCreativeData(): CreativeWorkspaceData {
  return {
    photos: [],
    customStickers: [],
    collections: [
      {
        id: 'col-memories',
        name: 'Daily Memories',
        description: 'Cozy everyday snapshots and journal moments',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'col-stickers',
        name: 'Favorite Cutouts',
        description: 'Handmade stickers for planners & goals',
        createdAt: new Date().toISOString(),
      },
    ],
    favoriteStickerIds: ['st-cute-bear', 'st-matcha-cup', 'st-floral-sakura'],
    recentlyUsedStickerIds: [],
    canvasByPage: {},
    trash: [],
    updatedAt: new Date().toISOString(),
  };
}

export async function loadCreativeWorkspace(userId: string): Promise<CreativeWorkspaceData> {
  try {
    const db = await openCreativeDb();
    const data = await new Promise<CreativeWorkspaceData | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(`user:${userId}:creative`);
      req.onsuccess = () => resolve((req.result as CreativeWorkspaceData | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
    if (data) {
      return {
        ...createEmptyCreativeData(),
        ...data,
        canvasByPage: data.canvasByPage ?? {},
        trash: data.trash ?? [],
      };
    }
  } catch {
    // Return fresh workspace if IndexedDB read fails
  }
  return createEmptyCreativeData();
}

export async function saveCreativeWorkspace(
  userId: string,
  data: CreativeWorkspaceData,
): Promise<void> {
  const payload: CreativeWorkspaceData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  const db = await openCreativeDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(payload, `user:${userId}:creative`);
    req.onsuccess = () => resolve();
    req.onerror = () => {
      const err = req.error;
      if (err && err.name === 'QuotaExceededError') {
        reject(new Error('Device storage is full. Please delete unused items or empty Trash.'));
      } else {
        reject(err ?? new Error('Failed to save creative workspace to IndexedDB.'));
      }
    };
  });
}

export async function getStorageUsageInfo(): Promise<StorageUsageInfo> {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      return {
        usedBytes: est.usage ?? 0,
        quotaBytes: est.quota ?? 0,
      };
    }
  } catch {
    // Ignore estimate errors
  }
  return { usedBytes: 0, quotaBytes: 0 };
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function compressImageToDataUrl(
  file: Blob,
  maxDimension = 1280,
  quality = 0.86,
  preservePng = false,
): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode image.'));
    el.src = rawUrl;
  });

  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawUrl;

  ctx.drawImage(img, 0, 0, width, height);
  return preservePng
    ? canvas.toDataURL('image/png')
    : canvas.toDataURL('image/jpeg', quality);
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
