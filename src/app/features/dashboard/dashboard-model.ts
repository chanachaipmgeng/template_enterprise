/** Pure helpers for the budget dashboard. No Angular imports, so they are easy to unit test. */
import type { MessageKey } from '../../core/i18n';
import type { BudgetCardItem } from '../../shared/ui/budget-board/budget-board-model';
import type { BudgetCategory } from './dashboard.data';

type Picked = ReadonlySet<string>;

export interface BudgetStats {
  /** How many categories count. */
  count: number;
  /** Planned budget of the selected categories. */
  planned: number;
  spent: number;
  /** Planned minus spent, never below 0. */
  remaining: number;
  /** Whole percent of `planned` already spent, held between 0 and 100. 0 when nothing is planned. */
  usedPercent: number;
  remainingPercent: number;
  /** Whole percent of the planned budget of every category that the selection holds. */
  shareOfAll: number;
  /** Spend of the last month of the data and of the month before it, for the change pill. */
  lastMonth: number;
  prevMonth: number;
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + (Number.isFinite(value) ? Math.max(0, value) : 0), 0);
}

/** What one category has spent over all months. */
export function spentOf(category: Pick<BudgetCategory, 'monthly'>): number {
  return sum(category.monthly);
}

function percent(part: number, whole: number): number {
  if (!(whole > 0) || !Number.isFinite(part)) return 0;
  return Math.min(100, Math.max(0, Math.round((part / whole) * 100)));
}

/** Figures of the selected categories: planned, spent, what is left, the shares and the last two months. */
export function budgetStats(categories: readonly BudgetCategory[], selected: Picked): BudgetStats {
  const picked = categories.filter((category) => selected.has(category.id));
  const planned = sum(picked.map((category) => category.planned));
  const spent = sum(picked.map(spentOf));
  const months = Math.max(0, ...picked.map((category) => category.monthly.length));
  const at = (index: number) => sum(picked.map((category) => category.monthly[index] ?? 0));
  return {
    count: picked.length,
    planned,
    spent,
    remaining: Math.max(0, planned - spent),
    usedPercent: percent(spent, planned),
    remainingPercent: planned > 0 ? Math.max(0, 100 - percent(spent, planned)) : 0,
    shareOfAll: percent(planned, sum(categories.map((category) => category.planned))),
    lastMonth: months > 0 ? at(months - 1) : 0,
    prevMonth: months > 1 ? at(months - 2) : 0,
  };
}

/** The cards of the toggle grid, priced by the planned budget. `text` turns a copy key into the words of the page. */
export function cardItems(categories: readonly BudgetCategory[], text: (key: MessageKey) => string): BudgetCardItem[] {
  return categories.map((category) => ({
    id: category.id,
    label: text(category.labelKey),
    description: text(category.hintKey),
    amount: category.planned,
    tone: category.tone,
    icon: category.icon,
  }));
}

/**
 * Rows for a stacked column chart: one row per month with a field per category, in thousands of baht.
 * Categories that are not selected are left out of every row, so the chart has no series for them.
 */
export function monthlyRows(
  categories: readonly BudgetCategory[],
  selected: Picked,
  labels: readonly string[],
): Record<string, string | number>[] {
  const picked = categories.filter((category) => selected.has(category.id));
  return labels.map((label, index) => {
    const row: Record<string, string | number> = { x: label };
    for (const category of picked) row[category.id] = Math.round(((category.monthly[index] ?? 0) / 1000) * 10) / 10;
    return row;
  });
}

/** One CSV row per selected category: label, planned, spent, remaining. */
export function summaryRows(
  categories: readonly BudgetCategory[],
  selected: Picked,
  labelOf: (category: BudgetCategory) => string,
): { category: string; planned: number; spent: number; remaining: number }[] {
  return categories
    .filter((category) => selected.has(category.id))
    .map((category) => {
      const spent = spentOf(category);
      return { category: labelOf(category), planned: category.planned, spent, remaining: Math.max(0, category.planned - spent) };
    });
}
