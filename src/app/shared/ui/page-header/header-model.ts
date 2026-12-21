/**
 * Types and pure helpers for the page-header family.
 * Keep this file free of Syncfusion runtime imports so specs can load it.
 */
import type { SfButtonVariant } from '../../sf/sf-button-style';

export interface HeaderTab {
  id: string;
  label: string;
  /** Shown as a badge next to the label. */
  count?: number;
  disabled?: boolean;
}

export interface HeaderMenuItem {
  id: string;
  text: string;
  iconCss?: string;
  separator?: boolean;
  disabled?: boolean;
}

export type HeaderActionKind = 'button' | 'split' | 'menu';

export interface HeaderAction {
  id: string;
  /** Empty label renders an icon-only button; give it `ariaLabel`. */
  label?: string;
  /** Syncfusion icon class, for example `e-icons e-settings`. */
  icon?: string;
  variant?: SfButtonVariant;
  /** `split` and `menu` need `items`. Default is `button`. */
  kind?: HeaderActionKind;
  items?: readonly HeaderMenuItem[];
  disabled?: boolean;
  ariaLabel?: string;
}

export interface HeaderActionEvent {
  /** Id of the action that fired. */
  id: string;
  /** Id of the chosen menu item for `split` and `menu` actions. */
  itemId?: string;
}

export interface HeaderSelectOption {
  id: string;
  text: string;
}

export interface HeaderFilter {
  key: string;
  placeholder: string;
  options: readonly HeaderSelectOption[];
}

/** Filter values by key. An empty string means "not set". */
export type HeaderFilterValues = Record<string, string>;

export interface HeaderDateRange {
  start: Date | null;
  end: Date | null;
}

export interface HeaderPerson {
  id: string;
  name: string;
}

const NAV_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

/** True when `nextTabIndex` handles the key. */
export function isTabNavKey(key: string): boolean {
  return NAV_KEYS.has(key);
}

/**
 * Index of the tab that arrow, Home and End keys should move to.
 * Disabled tabs are skipped and the strip wraps. Returns `current` when nothing is enabled.
 */
export function nextTabIndex(current: number, key: string, tabs: readonly Pick<HeaderTab, 'disabled'>[]): number {
  const count = tabs.length;
  if (!count || !NAV_KEYS.has(key)) return current;
  const enabled = (index: number) => !tabs[index]?.disabled;
  if (key === 'Home') {
    const first = tabs.findIndex((_, index) => enabled(index));
    return first < 0 ? current : first;
  }
  if (key === 'End') {
    for (let index = count - 1; index >= 0; index--) if (enabled(index)) return index;
    return current;
  }
  const step = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
  for (let hop = 1; hop <= count; hop++) {
    const index = (((current + step * hop) % count) + count) % count;
    if (enabled(index)) return index;
  }
  return current;
}

export interface DateRangePreset {
  id: string;
  label: string;
}

export const DATE_RANGE_PRESETS: readonly DateRangePreset[] = [
  { id: 'today', label: 'วันนี้' },
  { id: 'last7', label: '7 วันล่าสุด' },
  { id: 'last30', label: '30 วันล่าสุด' },
  { id: 'thisMonth', label: 'เดือนนี้' },
  { id: 'lastMonth', label: 'เดือนที่แล้ว' },
  { id: 'custom', label: 'กำหนดเอง' },
];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Range for a preset id, or `null` for `custom` and unknown ids. */
export function resolveRangePreset(id: string, now: Date = new Date()): HeaderDateRange | null {
  const today = startOfDay(now);
  const year = today.getFullYear();
  const month = today.getMonth();
  switch (id) {
    case 'today':
      return { start: today, end: today };
    case 'last7':
      return { start: new Date(year, month, today.getDate() - 6), end: today };
    case 'last30':
      return { start: new Date(year, month, today.getDate() - 29), end: today };
    case 'thisMonth':
      return { start: new Date(year, month, 1), end: new Date(year, month + 1, 0) };
    case 'lastMonth':
      return { start: new Date(year, month - 1, 1), end: new Date(year, month, 0) };
    default:
      return null;
  }
}

/** Number of filters that have a value. */
export function activeFilterCount(values: Readonly<Record<string, string | null | undefined>>): number {
  return Object.values(values).filter((value) => value != null && String(value).trim() !== '').length;
}

/** Filter values with every key cleared. */
export function emptyFilters(keys: readonly string[]): HeaderFilterValues {
  return Object.fromEntries(keys.map((key) => [key, ''] as const));
}

/** How many people are hidden behind a "+N" chip. */
export function overflowCount(total: number, visible: number): number {
  return Math.max(0, total - Math.max(0, visible));
}