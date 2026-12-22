import type { Locale } from '../../../core/i18n';
import type { ListGlyphName } from '../list/list-glyph';

/** Tint of a card cover. These are the tone tokens the list and tile blocks already use. */
export type CardTone = 'primary' | 'teal' | 'violet' | 'coral' | 'cyan' | 'amber' | 'good';

export const CARD_TONES: readonly CardTone[] = ['primary', 'teal', 'violet', 'coral', 'cyan', 'amber', 'good'];

/** Tone for the n-th card, so a row of cards gets different covers without the page choosing each one. */
export function toneAt(index: number): CardTone {
  const size = CARD_TONES.length;
  const safe = Number.isFinite(index) ? Math.trunc(index) : 0;
  return CARD_TONES[((safe % size) + size) % size] ?? 'primary';
}

/** One person on a card: the name is drawn as initials and also used to pick a stable colour. */
export interface CardPerson {
  name: string;
  role?: string;
  /** ISO date, for example `2026-04-17`. Shown as text under the role when set. */
  date?: string;
}

/** Content of one card. Variants read the fields they draw and ignore the rest. */
export interface CardItem {
  id: string;
  title: string;
  text: string;
  glyph?: ListGlyphName;
  tone?: CardTone;
  /** Small category label, shown as #Category or as an eyebrow depending on the variant. */
  category?: string;
  author?: CardPerson;
}

/** A card with community feedback: who rated it, the score out of 5 and how many reviews there are. */
export interface CardRated extends CardItem {
  rating: number;
  reviewCount: number;
  reviewers: readonly string[];
}

/** A card that lists what you get, with a name and a one-line promise above the list. */
export interface CardOffer {
  id: string;
  name: string;
  tagline: string;
  benefits: readonly string[];
  glyph?: ListGlyphName;
  tone?: CardTone;
}

/** CSS colour for a tone, for tags and rules that take a custom property such as --tag-tone. */
export function toneVar(tone: CardTone): string {
  return tone === 'primary' ? 'var(--primary-bright)' : `var(--${tone})`;
}

export interface AvatarStack {
  shown: readonly string[];
  /** How many more people there are than `shown`. */
  extra: number;
}

/** Splits a list of names into the avatars to draw and a "+N" count for the rest. */
export function avatarStack(names: readonly string[], max: number): AvatarStack {
  const limit = Math.max(0, Math.trunc(max));
  const shown = names.slice(0, limit);
  return { shown, extra: names.length - shown.length };
}

/** Keeps a heading level between 1 and 6, and falls back to 3 for anything that is not a number. */
export function headingLevel(level: number): 1 | 2 | 3 | 4 | 5 | 6 {
  if (!Number.isFinite(level)) return 3;
  return Math.min(6, Math.max(1, Math.trunc(level))) as 1 | 2 | 3 | 4 | 5 | 6;
}

/**
 * Writes an ISO date such as `2026-04-17` as "17 เม.ย. 2026" or "17 Apr 2026" (Gregorian years in both).
 * It reads the date in UTC so the day does not move with the viewer's time zone. Returns '' for text that is not a date.
 */
export function formatCardDate(iso: string | null | undefined, locale: Locale): string {
  if (!iso) return '';
  const time = Date.parse(iso);
  if (!Number.isFinite(time)) return '';
  const tag = locale === 'th' ? 'th-TH-u-ca-gregory' : 'en-GB';
  return new Intl.DateTimeFormat(tag, { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(time);
}

/** Review count as grouped digits, for example `1,280`. The count-up directive reads this shape. */
export function formatCount(value: number): string {
  return Math.max(0, Math.trunc(value)).toLocaleString('en-US');
}
