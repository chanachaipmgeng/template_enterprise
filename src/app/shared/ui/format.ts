/** Number formats the blocks share. Digits are always Western (en-US) so `appCountUp` can read them. */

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

/** `฿1,279.00`, the format `appCountUp` expects. */
export function formatBaht(value: number): string {
  return `฿${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** A whole count as grouped digits, for example `1,280`. The count-up directive reads this shape. */
export function formatCount(value: number): string {
  return Math.max(0, Math.trunc(value)).toLocaleString('en-US');
}

/** A rating or score with a fixed number of decimals, for example `4.6`. */
export function formatScore(value: number, digits = 1): string {
  return (Number.isFinite(value) ? value : 0).toFixed(digits);
}
