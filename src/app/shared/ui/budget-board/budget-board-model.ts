/**
 * Pure helpers for the budget board blocks (toggle cards + breakdown panel). No Angular imports, so they are easy to
 * unit test. Money formatting reuses `../format`, so digits stay Western and `appCountUp` can read the result.
 */
import { formatMoney } from '../format';
import type { ListGlyphName } from '../list/list-glyph';
import type { Tone } from '../tone';

/** One priced line: a card the person can switch on, or the always-on base of the total. */
export interface BudgetLine {
  id: string;
  label: string;
  amount: number;
  tone: Tone;
}

/** A line with the words and icon of its card in the toggle grid. */
export interface BudgetCardItem extends BudgetLine {
  description: string;
  icon: ListGlyphName;
}

/** A line as the breakdown panel draws it: its slice of the total and whether it counts. */
export interface BudgetSegment extends BudgetLine {
  /** What the line adds to the total. 0 when it is switched off, so its bar segment collapses. */
  value: number;
  /** Whole percent of the total. All shares of one list add up to 100 (or all 0 when the total is 0). */
  share: number;
  active: boolean;
  /** The always-on base line. */
  base: boolean;
}

type Picked = ReadonlySet<string> | readonly string[];

function has(selected: Picked, id: string): boolean {
  return Array.isArray(selected) ? selected.includes(id) : (selected as ReadonlySet<string>).has(id);
}

/** An amount that can be added: finite and not below zero. Anything else counts as 0. */
export function safeAmount(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** A new set with `id` switched. The input is never changed. */
export function toggleSelected(selected: Picked, id: string): Set<string> {
  const next = new Set<string>(selected);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

/** `base` plus the amount of every selected line. Invalid and negative amounts count as 0. */
export function totalOf(lines: readonly Pick<BudgetLine, 'id' | 'amount'>[], selected: Picked, base = 0): number {
  return lines.reduce((sum, line) => (has(selected, line.id) ? sum + safeAmount(line.amount) : sum), safeAmount(base));
}

/**
 * Whole-percent shares that always add up to 100, using the largest-remainder rule (ties go to the earlier value).
 * An empty, zero or invalid total gives all zeros, never NaN.
 */
export function shareOf(values: readonly number[]): number[] {
  const safe = values.map(safeAmount);
  const total = safe.reduce((sum, value) => sum + value, 0);
  if (!(total > 0)) return safe.map(() => 0);
  const exact = safe.map((value) => (value / total) * 100);
  const shares = exact.map((value) => Math.floor(value));
  let left = 100 - shares.reduce((sum, value) => sum + value, 0);
  const order = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .filter((entry) => safe[entry.index]! > 0)
    .sort((a, b) => b.rest - a.rest || a.index - b.index);
  for (let i = 0; left > 0 && order.length > 0; i = (i + 1) % order.length, left--) shares[order[i]!.index]!++;
  return shares;
}

/**
 * Every line in order (the base first when there is one) with the amount it adds and its share of the total.
 * Lines that are switched off stay in the list with `value` 0, so the bar can shrink them and the list can dim them.
 */
export function segmentsOf(
  lines: readonly BudgetLine[],
  selected: Picked,
  base?: BudgetLine | null,
): BudgetSegment[] {
  const all: { line: BudgetLine; base: boolean; active: boolean }[] = [
    ...(base ? [{ line: base, base: true, active: true }] : []),
    ...lines.map((line) => ({ line, base: false, active: has(selected, line.id) })),
  ];
  const values = all.map((entry) => (entry.active ? safeAmount(entry.line.amount) : 0));
  const shares = shareOf(values);
  return all.map((entry, index) => ({
    ...entry.line,
    value: values[index]!,
    share: shares[index]!,
    active: entry.active,
    base: entry.base,
  }));
}

/** "2 / 4": how many are on out of how many there are. Both numbers are held to whole numbers from 0. */
export function countText(selected: number, total: number): string {
  const whole = (value: number) => (Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0);
  const of = whole(total);
  return `${Math.min(whole(selected), of)} / ${of}`;
}

/** Whole baht with thousands separators and a symbol, for example `฿480,000`. Use the symbol `$` for dollars. */
export function formatBudget(value: number, symbol = '฿'): string {
  return formatMoney(safeAmount(value), symbol, 0);
}

/** Money with a leading plus for the value line on a card, for example `+฿180,000`. */
export function formatAdd(value: number, symbol = '฿'): string {
  return `+${formatBudget(value, symbol)}`;
}

/** `"a,b"` as a set of the ids that really exist. Unknown and repeated ids are dropped. `null` gives `fallback`. */
export function parseSelection(
  text: string | null | undefined,
  valid: readonly string[],
  fallback: readonly string[] = [],
): Set<string> {
  if (text == null) return new Set(fallback.filter((id) => valid.includes(id)));
  const known = new Set(valid);
  return new Set(
    text
      .split(',')
      .map((id) => id.trim())
      .filter((id) => known.has(id)),
  );
}

/** The ids of `selected` in the order of `order`, joined with commas, for a URL query value. */
export function serializeSelection(selected: Picked, order: readonly string[]): string {
  return order.filter((id) => has(selected, id)).join(',');
}

/** Whether two selections hold the same ids. */
export function sameSelection(a: Picked, b: Picked): boolean {
  const left = new Set<string>(a);
  const right = new Set<string>(b);
  return left.size === right.size && [...left].every((id) => right.has(id));
}
