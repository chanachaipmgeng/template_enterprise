/** Pure helpers for the list blocks. Components keep the state, these keep the rules. */

/** Adds the id when it is missing and removes it when it is there. Keeps the order of the other ids. */
export function toggleId(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((current) => current !== id) : [...ids, id];
}

/** Moves one item to another index. Out-of-range targets are clamped, and the input array is never changed. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  if (from < 0 || from >= next.length) return next;
  const target = Math.max(0, Math.min(next.length - 1, to));
  if (target === from) return next;
  const [moved] = next.splice(from, 1);
  next.splice(target, 0, moved as T);
  return next;
}

/** Case-insensitive contains match on any of the picked fields. An empty query keeps every item. */
export function searchItems<T>(items: readonly T[], query: string, pick: (item: T) => readonly (string | undefined)[]): T[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...items];
  return items.filter((item) => pick(item).some((field) => (field ?? '').toLowerCase().includes(needle)));
}

/** Number of items that are not read yet. Items without a `read` flag count as unread. */
export function unreadRows(items: readonly { read?: boolean }[]): number {
  return items.filter((item) => !item.read).length;
}

/** Text for a count chip: `7`, and `99+` once it passes the limit. */
export function badgeCount(count: number, max = 99): string {
  return count > max ? `${max}+` : String(Math.max(0, Math.trunc(count)));
}

/** One product row of a cart. `discount` is a percent between 0 and 100. */
export interface CartLine {
  id: string;
  price: number;
  qty: number;
  discount?: number;
}

export interface CartTotals {
  /** Pieces in the cart. */
  count: number;
  /** Price before discounts. */
  subtotal: number;
  /** What the discounts take off. */
  saved: number;
  /** Price to pay. */
  total: number;
}

export function clampQty(qty: number, max = 99): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.max(1, Math.min(max, Math.trunc(qty)));
}

function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Price to pay for one line after its discount. */
export function lineTotal(line: CartLine): number {
  const percent = Math.max(0, Math.min(100, line.discount ?? 0));
  return cents(line.price * line.qty * (1 - percent / 100));
}

export function cartTotals(lines: readonly CartLine[]): CartTotals {
  let count = 0;
  let subtotal = 0;
  let total = 0;
  for (const line of lines) {
    count += line.qty;
    subtotal += line.price * line.qty;
    total += lineTotal(line);
  }
  return { count, subtotal: cents(subtotal), saved: cents(subtotal - total), total: cents(total) };
}

/** Sets the quantity of one line, clamped to 1..max. */
export function setQty<T extends CartLine>(lines: readonly T[], id: string, qty: number, max = 99): T[] {
  return lines.map((line) => (line.id === id ? { ...line, qty: clampQty(qty, max) } : line));
}

export function removeLine<T extends { id: string }>(lines: readonly T[], id: string): T[] {
  return lines.filter((line) => line.id !== id);
}
