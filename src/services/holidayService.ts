import { getCountryByName } from '../data/countries';
import type { CalendarEvent } from '../types';
import { dbGet, dbSet } from './storage';

export interface PublicHolidayRecord {
  date: string; // YYYY-MM-DD
  localName: string;
  name: string;
  countryCode: string;
}

const NAGER_SUPPORTED_CODES = new Set([
  'ID',
  'JP',
  'SG',
  'VN',
  'CN',
  'HK',
  'KR',
  'FR',
  'DE',
  'NL',
  'AU',
  'NZ',
  'US',
  'GB',
  'CA',
]);

export function isCountryHolidaySyncSupported(countryName: string): boolean {
  const meta = getCountryByName(countryName);
  return Boolean(meta && NAGER_SUPPORTED_CODES.has(meta.code));
}

export async function fetchCountryHolidays(
  countryName: string,
  year: number,
  preferLocalName = true,
): Promise<{ events: CalendarEvent[]; supported: boolean; fromCache: boolean }> {
  const meta = getCountryByName(countryName);
  if (!meta || !NAGER_SUPPORTED_CODES.has(meta.code)) {
    return { events: [], supported: false, fromCache: false };
  }

  const cacheKey = `holidays:${meta.code}:${year}`;
  const cached = await dbGet<PublicHolidayRecord[]>(cacheKey);

  let records: PublicHolidayRecord[] | null = cached;
  let fromCache = Boolean(cached);

  if (!records) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return { events: [], supported: true, fromCache: false };
    }
    try {
      const res = await fetch(
        `https://date.nager.at/api/v3/PublicHolidays/${year}/${meta.code}`,
      );
      if (!res.ok) {
        return { events: [], supported: true, fromCache: false };
      }
      const data = (await res.json()) as PublicHolidayRecord[];
      if (Array.isArray(data)) {
        records = data;
        fromCache = false;
        await dbSet(cacheKey, data);
      }
    } catch {
      return { events: [], supported: true, fromCache: false };
    }
  }

  if (!records) {
    return { events: [], supported: true, fromCache: false };
  }

  // Deduplicate by date+title
  const seen = new Set<string>();
  const events: CalendarEvent[] = [];
  for (const h of records) {
    const title = preferLocalName && h.localName ? h.localName : h.name;
    const key = `${h.date}:${title}`;
    if (seen.has(key)) continue;
    seen.add(key);

    events.push({
      id: `hol-${meta.code}-${h.date}-${events.length}`,
      title,
      date: h.date,
      allDay: true,
      category: 'holiday',
      color: '#BFE3D8',
      recurrence: 'none',
      notes: `${meta.name} Public Holiday (${h.name})`,
    });
  }

  return { events, supported: true, fromCache };
}
