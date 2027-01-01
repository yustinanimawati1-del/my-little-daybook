import type { CalendarEvent } from '../types';
import { addDays } from './dateUtils';

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsDate(dateKey: string): string {
  return dateKey.replace(/-/g, '');
}

function toIcsLocalDateTime(dateKey: string, timeHHMM: string): string {
  const [hh = '09', mm = '00'] = timeHHMM.split(':');
  return `${toIcsDate(dateKey)}T${hh.padStart(2, '0')}${mm.padStart(2, '0')}00`;
}

function toIcsUtcStamp(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  return safe.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function buildIcsContent(
  events: CalendarEvent[],
  calendarName = 'My Little Daybook',
): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//My Little Daybook//Calendar Export//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
  ];

  for (const ev of events) {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${ev.id}@mylittledaybook.app`);
    lines.push(`DTSTAMP:${toIcsUtcStamp()}`);

    if (ev.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${toIcsDate(ev.date)}`);
      lines.push(`DTEND;VALUE=DATE:${toIcsDate(addDays(ev.date, 1))}`);
    } else {
      const startT = ev.startTime || '09:00';
      const endT = ev.endTime || '10:00';
      lines.push(`DTSTART:${toIcsLocalDateTime(ev.date, startT)}`);
      lines.push(`DTEND:${toIcsLocalDateTime(ev.date, endT)}`);
    }

    lines.push(`SUMMARY:${escapeIcsText(ev.title)}`);
    if (ev.notes?.trim()) {
      lines.push(`DESCRIPTION:${escapeIcsText(ev.notes.trim())}`);
    }

    if (ev.recurrence && ev.recurrence !== 'none') {
      lines.push(`RRULE:FREQ=${ev.recurrence.toUpperCase()}`);
    }

    if (typeof ev.reminderMinutes === 'number' && ev.reminderMinutes >= 0) {
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeIcsText(ev.title)}`);
      lines.push(`TRIGGER:-PT${ev.reminderMinutes}M`);
      lines.push('END:VALARM');
    }

    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadIcsFile(filename: string, events: CalendarEvent[], calendarName?: string): void {
  const content = buildIcsContent(events, calendarName);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.ics') ? filename : `${filename}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
