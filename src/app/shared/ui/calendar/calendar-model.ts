export interface CalendarPerson {
  id: string;
  name: string;
}

/** A scheduled item on one day. `start` and `end` are 24-hour "HH:mm". */
export interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  start: string;
  end: string;
  people?: readonly CalendarPerson[];
  online?: boolean;
  place?: string;
}

export interface CalendarTask {
  id: string;
  title: string;
  date: Date;
  start: string;
  end: string;
  done: boolean;
}

export type LeaveStatus = 'approved' | 'pending' | 'rejected';

export interface CalendarLeave {
  id: string;
  /** First day of the leave. */
  date: Date;
  /** Last day for leave that spans several days. Leave empty for one day. */
  endDate?: Date | null;
  type: string;
  status: LeaveStatus;
  note?: string;
}

export interface CalendarMonthGroup<T> {
  key: string;
  /** First day of the month. */
  month: Date;
  items: T[];
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function sameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Stable key for a day, "2026-12-22". Used to match calendar cells to items. */
export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function eventsOn<T extends { date: Date; start: string }>(items: readonly T[], day: Date | null): T[] {
  if (!day) return [];
  return items.filter((item) => sameDay(item.date, day)).sort((a, b) => a.start.localeCompare(b.start));
}

export function eventDays(items: readonly { date: Date }[]): ReadonlySet<string> {
  return new Set(items.map((item) => dayKey(item.date)));
}

/** Minutes between two "HH:mm" times. Returns 0 for invalid input or an end before the start. */
export function minutesBetween(start: string, end: string): number {
  const from = toMinutes(start);
  const to = toMinutes(end);
  if (from === null || to === null || to < from) return 0;
  return to - from;
}

function toMinutes(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function formatRange(start: string, end: string): string {
  return `${start} - ${end}`;
}

/** 90 minutes becomes "1h 30m" with the given unit labels. */
export function formatDuration(minutes: number, units: { hour: string; minute: string }): string {
  if (minutes <= 0) return `0${units.minute}`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours}${units.hour}`);
  if (rest > 0) parts.push(`${rest}${units.minute}`);
  return parts.join(' ');
}

/** Groups items by calendar month, oldest month first, items inside a month by date. */
export function groupByMonth<T extends { date: Date }>(items: readonly T[]): CalendarMonthGroup<T>[] {
  const groups = new Map<string, CalendarMonthGroup<T>>();
  for (const item of [...items].sort((a, b) => a.date.getTime() - b.date.getTime())) {
    const key = `${item.date.getFullYear()}-${String(item.date.getMonth() + 1).padStart(2, '0')}`;
    let group = groups.get(key);
    if (!group) {
      group = { key, month: new Date(item.date.getFullYear(), item.date.getMonth(), 1), items: [] };
      groups.set(key, group);
    }
    group.items.push(item);
  }
  return [...groups.values()];
}

/** Share of done tasks as a whole number from 0 to 100. */
export function taskProgress(tasks: readonly { done: boolean }[]): number {
  if (tasks.length === 0) return 0;
  return Math.round((tasks.filter((task) => task.done).length / tasks.length) * 100);
}

export function monthLabel(date: Date, locale: 'th' | 'en'): string {
  return date.toLocaleDateString(locale === 'th' ? 'th-TH-u-ca-gregory' : 'en-US', { month: 'long', year: 'numeric' });
}

export function dayLabel(date: Date, locale: 'th' | 'en'): string {
  return date.toLocaleDateString(locale === 'th' ? 'th-TH-u-ca-gregory' : 'en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/** Short date for a timeline row, for example "22 Dec". */
export function shortDate(date: Date, locale: 'th' | 'en'): string {
  return date.toLocaleDateString(locale === 'th' ? 'th-TH-u-ca-gregory' : 'en-US', { day: 'numeric', month: 'short' });
}
