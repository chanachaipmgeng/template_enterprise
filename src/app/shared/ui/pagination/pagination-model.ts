/** Pure helpers for app-pagination. No Angular or Syncfusion imports, so they are easy to unit test. */

export const PAGE_SIZE_OPTIONS: readonly number[] = [10, 20, 50, 100];

/** Most page entries (numbers and ellipses) shown at once. */
export const PAGE_WINDOW_MAX = 8;

/** A page number, or an ellipsis standing for the hidden pages before (`gapStart`) or after (`gapEnd`). */
export type PageItem = number | 'gapStart' | 'gapEnd';

/** Number of pages for `total` items. Always at least 1 so an empty list still shows page 1 of 1. */
export function pageCount(total: number, pageSize: number): number {
  if (!Number.isFinite(total) || !Number.isFinite(pageSize) || pageSize < 1) return 1;
  return Math.max(1, Math.ceil(Math.max(0, total) / pageSize));
}

/** Keeps `page` inside 1..pages, falling back to 1 for non-numbers. */
export function clampPage(page: number, pages: number): number {
  if (!Number.isFinite(page)) return 1;
  return Math.min(Math.max(1, Math.trunc(page)), Math.max(1, pages));
}

/**
 * Page entries to render. Shows every page when they fit; otherwise keeps the first and last page and
 * replaces the rest with ellipses, so the row never grows past `max` entries.
 */
export function pageWindow(current: number, pages: number, max: number = PAGE_WINDOW_MAX): PageItem[] {
  const total = Math.max(1, Math.trunc(pages));
  const size = Math.max(5, Math.trunc(max));
  if (total <= size) return Array.from({ length: total }, (_, i) => i + 1);

  const page = clampPage(current, total);
  const lead = size - 2;
  if (page <= size - 3) {
    return [...Array.from({ length: lead }, (_, i) => i + 1), 'gapEnd', total];
  }
  if (page >= total - (size - 4)) {
    const start = total - lead + 1;
    return [1, 'gapStart', ...Array.from({ length: lead }, (_, i) => start + i)];
  }
  return [1, 'gapStart', page - 1, page, page + 1, 'gapEnd', total];
}

/** Page an ellipsis jumps to: about one window toward its side, never past the ends. */
export function jumpTarget(current: number, pages: number, side: 'gapStart' | 'gapEnd', max: number = PAGE_WINDOW_MAX): number {
  const step = Math.max(2, Math.trunc(max) - 2);
  return clampPage(side === 'gapStart' ? current - step : current + step, pages);
}

/** Page to show after the page size changes, so the first visible item stays on screen. */
export function pageAfterSizeChange(page: number, oldSize: number, newSize: number, total: number): number {
  const firstIndex = (clampPage(page, pageCount(total, oldSize)) - 1) * Math.max(1, oldSize);
  return clampPage(Math.floor(firstIndex / Math.max(1, newSize)) + 1, pageCount(total, newSize));
}
