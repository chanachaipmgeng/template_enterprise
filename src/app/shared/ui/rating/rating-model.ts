/** Pure helpers for the rating blocks. No Angular imports, so they are easy to unit test. */

export type RatingTone = 'bad' | 'coral' | 'amber' | 'good';

export interface RatingBreakdownRow {
  /** Star level, 5 down to 1. */
  stars: number;
  count: number;
  /** Bar length from 0 to 1, relative to the largest count. */
  ratio: number;
}

/** Keeps `value` in 0..max and rounds it to the nearest `step`. Non-numbers become 0. */
export function clampRating(value: number, max = 5, step = 1): number {
  if (!Number.isFinite(value)) return 0;
  const size = step > 0 ? step : 1;
  const stepped = Math.round(value / size) * size;
  return Math.min(Math.max(0, Number(stepped.toFixed(4))), Math.max(0, max));
}

/** Fill of each star from 0 to 1, for example 4.5 of 5 gives [1, 1, 1, 1, 0.5]. */
export function starFills(value: number, max = 5): number[] {
  const total = Math.max(0, Math.trunc(max));
  const clamped = Math.min(Math.max(0, Number.isFinite(value) ? value : 0), total);
  return Array.from({ length: total }, (_, index) => Math.min(1, Math.max(0, Number((clamped - index).toFixed(4)))));
}

export function formatScore(value: number, digits = 1): string {
  return (Number.isFinite(value) ? value : 0).toFixed(digits);
}

/** Average star level from counts listed 5 down to 1 (index 0 is five stars). Returns 0 when there are no ratings. */
export function averageOf(counts: readonly number[]): number {
  const total = counts.reduce((sum, count) => sum + Math.max(0, count), 0);
  if (!total) return 0;
  const weighted = counts.reduce((sum, count, index) => sum + Math.max(0, count) * (counts.length - index), 0);
  return weighted / total;
}

export function totalOf(counts: readonly number[]): number {
  return counts.reduce((sum, count) => sum + Math.max(0, count), 0);
}

/** One row per star level, five stars first, with bar lengths relative to the largest count. */
export function breakdownOf(counts: readonly number[]): RatingBreakdownRow[] {
  const peak = Math.max(0, ...counts);
  return counts.map((count, index) => ({
    stars: counts.length - index,
    count: Math.max(0, count),
    ratio: peak > 0 ? Math.max(0, count) / peak : 0,
  }));
}

/** Color family for a score: red at the low end, green at the top. */
export function scoreTone(value: number, max = 5): RatingTone {
  const share = max > 0 ? value / max : 0;
  if (share <= 0.2) return 'bad';
  if (share <= 0.4) return 'coral';
  if (share <= 0.6) return 'amber';
  return 'good';
}
