import type { Locale } from '../../../core/i18n';
import type { Tone } from '../tone';

/** What the row marker on the left shows: a step number, a date block, or a category chip with notice markers. */
export type SpotlightKind = 'steps' | 'events' | 'notices';

/** One entry of a spotlight: a row in the list and the media card it opens. Variants read the fields they draw. */
export interface SpotlightItem {
  id: string;
  title: string;
  /** One line under the title in the list. */
  summary: string;
  /** Pill on the top-left of the media card, for example `ขั้นที่ 01` or `เหลือ 12 ที่นั่ง`. */
  badge: string;
  /** Small line above the media title. */
  caption: string;
  /** Large title on the media card. */
  mediaTitle: string;
  /** Accessible name of the round arrow button on the media card. */
  ctaLabel: string;
  /** Artwork preset and marker tint. Defaults to `primary`. */
  tone?: Tone;
  /** Event day, or the day a notice was published. */
  date?: Date;
  /** Category chip of a notice. */
  category?: string;
  pinned?: boolean;
  /** Not read yet. A notice row shows a dot with a text label for it. */
  unread?: boolean;
  /** Short lines under the media title, for example the time and the place. */
  meta?: readonly string[];
}

/** `7` as `07`. Anything that is not a finite number gives `00`. */
export function pad2(value: number): string {
  if (!Number.isFinite(value)) return '00';
  return String(Math.abs(Math.trunc(value))).padStart(2, '0');
}

/** Index after `index`, wrapping from the last item to the first. An empty list has no index (-1). */
export function nextIndex(index: number, count: number): number {
  if (!(count > 0)) return -1;
  if (!Number.isFinite(index) || index < 0) return 0;
  return (Math.trunc(index) + 1) % count;
}

/** Index before `index`, wrapping from the first item to the last. An empty list has no index (-1). */
export function prevIndex(index: number, count: number): number {
  if (!(count > 0)) return -1;
  if (!Number.isFinite(index) || index < 0) return count - 1;
  return (Math.trunc(index) - 1 + count) % count;
}

/** Position of the item with this id, or -1 when there is none. */
export function indexOfId(items: readonly { id: string }[], id: string | null | undefined): number {
  if (id == null || id === '') return -1;
  return items.findIndex((item) => item.id === id);
}

/**
 * The index a key moves to on a vertical tab list: ArrowDown and ArrowUp step with wrap, Home and End jump to the ends.
 * Any other key, and an empty list, return null so the caller leaves the event alone.
 */
export function keyToIndex(key: string, index: number, count: number): number | null {
  if (!(count > 0)) return null;
  switch (key) {
    case 'ArrowDown':
      return nextIndex(index, count);
    case 'ArrowUp':
      return prevIndex(index, count);
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

export interface AutoplayState {
  /** The person or the system asks for less motion. */
  reduced: boolean;
  /** The person pressed the pause button. */
  paused: boolean;
  /** Time each item stays up. 0 (or less) turns autoplay off. */
  intervalMs: number;
  count: number;
}

/** Whether the progress bar should run and move to the next item by itself. */
export function shouldAutoplay(state: AutoplayState): boolean {
  return !state.reduced && !state.paused && state.intervalMs > 0 && state.count > 1;
}

/** Counter such as `01 / 03`. An empty list gives `00 / 00` and an index past the ends is held at the nearest item. */
export function counterText(index: number, total: number): string {
  if (!(total > 0)) return '00 / 00';
  const position = Math.min(total, Math.max(1, (Number.isFinite(index) ? Math.trunc(index) : 0) + 1));
  return `${pad2(position)} / ${pad2(total)}`;
}

export interface EventDateParts {
  day: string;
  month: string;
  weekday: string;
}

/** Locale tag for `Intl`. Thai keeps Gregorian years so the date matches the rest of the app. */
function intlTag(locale: Locale): string {
  return locale === 'th' ? 'th-TH-u-ca-gregory' : 'en-GB';
}

/**
 * The pieces of a date block: day number, short month and short weekday in the language of the page.
 * It reads the date in the viewer's time zone, because an event happens on that wall-clock day.
 * A missing or invalid date gives empty strings.
 */
export function eventDateParts(date: Date | null | undefined, locale: Locale): EventDateParts {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return { day: '', month: '', weekday: '' };
  const tag = intlTag(locale);
  return {
    day: String(date.getDate()),
    month: new Intl.DateTimeFormat(tag, { month: 'short' }).format(date),
    weekday: new Intl.DateTimeFormat(tag, { weekday: 'short' }).format(date),
  };
}

/** A date as "22 ธ.ค. 2026" or "22 Dec 2026". Empty for a missing or invalid date. */
export function formatSpotlightDate(date: Date | null | undefined, locale: Locale): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(intlTag(locale), { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

/** Pinned notices first, then the newest. A notice without a date goes after the dated ones. The input is not changed. */
export function sortNotices<T extends { pinned?: boolean; date?: Date }>(items: readonly T[]): T[] {
  const time = (item: T): number => {
    const value = item.date instanceof Date ? item.date.getTime() : Number.NaN;
    return Number.isNaN(value) ? Number.NEGATIVE_INFINITY : value;
  };
  return items
    .map((item, order) => ({ item, order }))
    .sort((a, b) => {
      const pin = Number(!!b.item.pinned) - Number(!!a.item.pinned);
      if (pin !== 0) return pin;
      const when = time(b.item) - time(a.item);
      if (when !== 0 && !Number.isNaN(when)) return when;
      return a.order - b.order;
    })
    .map((entry) => entry.item);
}
