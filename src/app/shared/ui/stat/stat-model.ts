/** Pure helpers for the statistics blocks. No Angular imports, so they are easy to unit test. */
import { deltaOf, type DeltaDirection } from '../chart/chart-model';

/** Colour of the icon chip and the sparkline. Each name maps to a theme token. */
export type StatAccent = 'primary' | 'teal' | 'violet' | 'amber' | 'coral' | 'cyan' | 'good' | 'bad';

/** Which side the change reads as: good (green), bad (red) or flat (muted). */
export type StatTone = 'good' | 'bad' | 'flat';

export type StatIconPosition = 'start' | 'end' | 'none';

/** Where the change pill sits on a card: after the value, top right, or in the line under the value. */
export type StatChangePlacement = 'value' | 'top' | 'caption';

export interface StatChange {
  /** Change in percent. Negative when the figure went down. */
  percent: number;
  direction: DeltaDirection;
  /** Extra text shown after the percent, for example the absolute difference "45.32". */
  detail?: string;
}

/** Token that tints the icon chip. Set it as `--stat-accent` on the card. */
export const STAT_ACCENT_VAR: Readonly<Record<StatAccent, string>> = {
  primary: 'var(--primary-bright)',
  teal: 'var(--teal)',
  violet: 'var(--violet)',
  amber: 'var(--amber)',
  coral: 'var(--coral)',
  cyan: 'var(--cyan)',
  good: 'var(--good)',
  bad: 'var(--bad)',
};

/** Position of each accent in `chartPalette()`, so sparklines use the same colours as the charts. */
export const STAT_ACCENT_PALETTE: Readonly<Record<StatAccent, number>> = {
  primary: 0,
  teal: 1,
  amber: 2,
  violet: 3,
  good: 4,
  bad: 5,
  cyan: 6,
  coral: 7,
};

/** Change of `current` against `previous`. A zero or invalid baseline gives a flat change. */
export function changeOf(current: number, previous: number, detail?: string): StatChange {
  const delta = deltaOf(current, previous);
  return detail ? { ...delta, detail } : delta;
}

/** Tone of a change. For costs and errors pass `invert` so that going down reads as good. */
export function changeTone(direction: DeltaDirection, invert = false): StatTone {
  if (direction === 'flat') return 'flat';
  return (direction === 'up') !== invert ? 'good' : 'bad';
}

/** A number with at most two decimals and no trailing zeros: 12.5 stays 12.5, 15 stays 15. */
export function trimNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return String(Math.round(value * 100) / 100);
}

/** "+15%", "-2.5%" or "0%". With `detail` the text reads "+1.23% (45.32)". */
export function formatChange(change: StatChange): string {
  const sign = change.percent > 0 ? '+' : '';
  const base = `${sign}${trimNumber(change.percent)}%`;
  return change.detail ? `${base} (${change.detail})` : base;
}

/** Share of `current` in `target` as a whole percent, held between 0 and 100. Zero for a missing target. */
export function goalPercent(current: number, target: number): number {
  if (!Number.isFinite(current) || !Number.isFinite(target) || target <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((current / target) * 100)));
}
