import { dayKey, sameDay, startOfDay } from '../../../shared/ui/calendar/calendar-model';

/** Kinds shown on the sample desk calendar. */
export type MonthCalKind = 'meeting' | 'training' | 'deadline' | 'payroll' | 'leave' | 'review';

export type MonthCalView = 'month' | 'agenda';

export type AgendaWhen = 'upcoming' | 'past';

export interface MonthCalEvent {
  id: string;
  title: string;
  date: Date;
  /** 24-hour "HH:mm". */
  start: string;
  /** Length in hours. Half hours are allowed. */
  hours: number;
  kind: MonthCalKind;
  place?: string;
  /** Person on leave, when the kind is leave. */
  person?: string;
}

export interface MonthCalCell {
  date: Date;
  key: string;
  inMonth: boolean;
  today: boolean;
  events: MonthCalEvent[];
}

export interface AgendaGroup {
  key: string;
  date: Date;
  items: MonthCalEvent[];
}

export interface MonthCalDraft {
  title: string;
  kind: string;
  date: string;
  start: string;
  hours: string;
}

export type MonthCalField = 'title' | 'kind' | 'date' | 'start' | 'hours';

export const MONTH_CAL_KINDS: readonly MonthCalKind[] = [
  'meeting',
  'training',
  'deadline',
  'payroll',
  'leave',
  'review',
];

export const MONTH_CAL_VIEWS: readonly MonthCalView[] = ['month', 'agenda'];

const DAY_MS = 24 * 60 * 60 * 1000;
const AGENDA_DAYS = 42;

export function addDays(date: Date, days: number): Date {
  const start = startOfDay(date);
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + days);
}

/** Monday of the week that contains `date`. */
export function startOfWeek(date: Date): Date {
  const start = startOfDay(date);
  const offset = (start.getDay() + 6) % 7;
  return addDays(start, -offset);
}

export function dayDiff(later: Date, earlier: Date): number {
  return Math.round((startOfDay(later).getTime() - startOfDay(earlier).getTime()) / DAY_MS);
}

export function compareEvents(a: MonthCalEvent, b: MonthCalEvent): number {
  const byDay = startOfDay(a.date).getTime() - startOfDay(b.date).getTime();
  if (byDay !== 0) return byDay;
  return a.start.localeCompare(b.start);
}

export function eventsOfKinds(events: readonly MonthCalEvent[], kinds: ReadonlySet<MonthCalKind>): MonthCalEvent[] {
  return events.filter((event) => kinds.has(event.kind)).sort(compareEvents);
}

export function eventsOnDay(events: readonly MonthCalEvent[], day: Date): MonthCalEvent[] {
  return events.filter((event) => sameDay(event.date, day)).sort(compareEvents);
}

export function eventsInMonth(events: readonly MonthCalEvent[], month: Date): MonthCalEvent[] {
  return events.filter(
    (event) => event.date.getFullYear() === month.getFullYear() && event.date.getMonth() === month.getMonth(),
  );
}

export function toggleKind(kinds: ReadonlySet<MonthCalKind>, kind: MonthCalKind): Set<MonthCalKind> {
  const next = new Set(kinds);
  if (next.has(kind)) next.delete(kind);
  else next.add(kind);
  return next;
}

/** Six Monday-first weeks that cover the month of `month`. */
export function monthGrid(month: Date, today: Date, events: readonly MonthCalEvent[]): MonthCalCell[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const start = addDays(first, -lead);
  const cells: MonthCalCell[] = [];
  for (let index = 0; index < 42; index++) {
    const date = addDays(start, index);
    cells.push({
      date,
      key: dayKey(date),
      inMonth: date.getMonth() === month.getMonth() && date.getFullYear() === month.getFullYear(),
      today: sameDay(date, today),
      events: eventsOnDay(events, date),
    });
  }
  return cells;
}

export function cellPreview(events: readonly MonthCalEvent[], limit = 2): { shown: MonthCalEvent[]; extra: number } {
  return { shown: events.slice(0, limit), extra: Math.max(0, events.length - limit) };
}

export function weekEvents(events: readonly MonthCalEvent[], day: Date): MonthCalEvent[] {
  const start = startOfWeek(day).getTime();
  const end = addDays(startOfWeek(day), 7).getTime();
  return events
    .filter((event) => {
      const time = startOfDay(event.date).getTime();
      return time >= start && time < end;
    })
    .sort(compareEvents);
}

export function nextEvent(events: readonly MonthCalEvent[], day: Date): MonthCalEvent | null {
  const key = dayKey(startOfDay(day));
  return [...events].sort(compareEvents).find((event) => dayKey(event.date) >= key) ?? null;
}

export function awayOn(events: readonly MonthCalEvent[], day: Date): MonthCalEvent[] {
  return eventsOnDay(events, day).filter((event) => event.kind === 'leave');
}

export function deadlinesInWeek(events: readonly MonthCalEvent[], day: Date): MonthCalEvent[] {
  return weekEvents(events, day).filter((event) => event.kind === 'deadline');
}

export function eventRoute(kind: MonthCalKind): string | null {
  if (kind === 'leave') return '/portal';
  if (kind === 'deadline' || kind === 'payroll') return '/records';
  return null;
}

export function agendaEvents(
  events: readonly MonthCalEvent[],
  today: Date,
  when: AgendaWhen,
): MonthCalEvent[] {
  const start = startOfDay(today);
  const from = when === 'upcoming' ? start : addDays(start, -AGENDA_DAYS);
  const to = when === 'upcoming' ? addDays(start, AGENDA_DAYS) : start;
  return events
    .filter((event) => {
      const time = startOfDay(event.date).getTime();
      if (when === 'upcoming') return time >= from.getTime() && time < to.getTime();
      return time >= from.getTime() && time < to.getTime();
    })
    .sort(compareEvents);
}

export function groupAgenda(events: readonly MonthCalEvent[]): AgendaGroup[] {
  const groups: AgendaGroup[] = [];
  for (const event of [...events].sort(compareEvents)) {
    const key = dayKey(event.date);
    const last = groups[groups.length - 1];
    if (last?.key === key) last.items.push(event);
    else groups.push({ key, date: startOfDay(event.date), items: [event] });
  }
  return groups;
}

export function parseDay(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return dayKey(date) === value.trim() ? date : null;
}

export function endTime(start: string, hours: number): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(start.trim());
  if (!match || !Number.isFinite(hours)) return start;
  const total = Number(match[1]) * 60 + Number(match[2]) + Math.round(hours * 60);
  const wrapped = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  const hour = Math.floor(wrapped / 60);
  const minute = wrapped % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function draftIssues(draft: MonthCalDraft): MonthCalField[] {
  const missing: MonthCalField[] = [];
  if (!draft.title.trim()) missing.push('title');
  if (!MONTH_CAL_KINDS.includes(draft.kind as MonthCalKind)) missing.push('kind');
  if (!parseDay(draft.date)) missing.push('date');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.start.trim())) missing.push('start');
  const hours = Number(draft.hours);
  if (!Number.isFinite(hours) || hours <= 0 || hours > 12) missing.push('hours');
  return missing;
}

export function shiftMonth(month: Date, delta: number): Date {
  return new Date(month.getFullYear(), month.getMonth() + delta, 1);
}
