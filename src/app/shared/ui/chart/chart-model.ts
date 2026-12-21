/** Pure helpers for the chart blocks. No Angular imports, so they are easy to unit test. */

/** A choice in a dropdown or segmented switch on a chart card. */
export interface ChartOption {
  id: string;
  label: string;
}

export type DeltaDirection = 'up' | 'down' | 'flat';

export interface Delta {
  /** Change in percent, rounded to one decimal. 0 when there is nothing to compare. */
  percent: number;
  direction: DeltaDirection;
}

/** Change of `current` against `previous` in percent. A zero or invalid baseline gives a flat delta. */
export function deltaOf(current: number, previous: number): Delta {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) {
    return { percent: 0, direction: 'flat' };
  }
  const percent = Math.round(((current - previous) / Math.abs(previous)) * 1000) / 10;
  return { percent, direction: percent > 0 ? 'up' : percent < 0 ? 'down' : 'flat' };
}

/** Short number: 1,250 becomes "1.3K", 2,400,000 becomes "2.4M". Small numbers stay whole. */
export function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}${trim(abs / 1_000_000_000)}B`;
  if (abs >= 1_000_000) return `${sign}${trim(abs / 1_000_000)}M`;
  if (abs >= 1_000) return `${sign}${trim(abs / 1_000)}K`;
  return `${sign}${trim(abs)}`;
}

function trim(value: number): string {
  return String(Math.round(value * 10) / 10);
}

/** Money with thousands separators and a fixed number of decimals, for example "$1,278.45". */
export function formatMoney(value: number, symbol = '$', digits = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  const body = Math.abs(safe).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${safe < 0 ? '-' : ''}${symbol}${body}`;
}

/** Share of each value in the total, in percent rounded to whole numbers. All zero for an empty total. */
export function shareOf(values: readonly number[]): number[] {
  const total = seriesTotal(values);
  if (!total) return values.map(() => 0);
  return values.map((value) => Math.round((Math.max(0, value) / total) * 100));
}

/** Sum of the positive values. Negative and invalid values count as zero. */
export function seriesTotal(values: readonly number[]): number {
  return values.reduce((sum, value) => sum + (Number.isFinite(value) ? Math.max(0, value) : 0), 0);
}

/** Round an axis maximum up to half a power of ten, for example 87 becomes 90 and 1,180 becomes 1,500. */
export function niceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 10;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = magnitude / 2;
  return Math.ceil(value / step) * step;
}
