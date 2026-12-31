const DB_NAME = 'my-little-daybook-db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const LS_PREFIX = 'mld_';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function dbGet<T>(key: string): Promise<T | null> {
  try {
    const db = await openDatabase();
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(`${LS_PREFIX}${key}`);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }
}

export async function dbSet<T>(key: string, value: T): Promise<void> {
  try {
    localStorage.setItem(`${LS_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore localStorage quota errors
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Fallback already written to localStorage
  }
}

export async function dbDelete(key: string): Promise<void> {
  try {
    localStorage.removeItem(`${LS_PREFIX}${key}`);
  } catch {
    // Ignore
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore
  }
}

export function getSyncThemeCache(): string | null {
  try {
    return localStorage.getItem(`${LS_PREFIX}active_theme`);
  } catch {
    return null;
  }
}

export function setSyncThemeCache(theme: string): void {
  try {
    localStorage.setItem(`${LS_PREFIX}active_theme`, theme);
  } catch {
    // Ignore
  }
}

export function getSyncDarkModeCache(): boolean {
  try {
    return localStorage.getItem(`${LS_PREFIX}dark_mode`) === 'true';
  } catch {
    return false;
  }
}

export function setSyncDarkModeCache(enabled: boolean): void {
  try {
    localStorage.setItem(`${LS_PREFIX}dark_mode`, enabled ? 'true' : 'false');
  } catch {
    // Ignore
  }
}
