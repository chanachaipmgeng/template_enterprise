import type { BadgeTone } from '../badge';
import { searchItems } from '../list/list-model';

/** Pure helpers for the tile blocks. Components keep the state, these keep the rules. */

export type TilePriority = 'high' | 'medium' | 'low';
export type TileTicketStatus = 'open' | 'in-progress' | 'closed';
export type TileTransactionStatus = 'completed' | 'pending' | 'failed';
export type TileRange = 'week' | 'month' | 'all';

export const TILE_PRIORITIES: readonly TilePriority[] = ['high', 'medium', 'low'];
export const TILE_TICKET_STATUSES: readonly TileTicketStatus[] = ['open', 'in-progress', 'closed'];

const PRIORITY_TONE: Readonly<Record<TilePriority, BadgeTone>> = { high: 'danger', medium: 'warning', low: 'success' };
const TICKET_TONE: Readonly<Record<TileTicketStatus, BadgeTone>> = { open: 'info', 'in-progress': 'primary', closed: 'success' };
const TRANSACTION_TONE: Readonly<Record<TileTransactionStatus, BadgeTone>> = {
  completed: 'success',
  pending: 'warning',
  failed: 'danger',
};

export function priorityTone(priority: TilePriority): BadgeTone {
  return PRIORITY_TONE[priority];
}

export function ticketTone(status: TileTicketStatus): BadgeTone {
  return TICKET_TONE[status];
}

export function transactionTone(status: TileTransactionStatus): BadgeTone {
  return TRANSACTION_TONE[status];
}

export interface TicketFilter {
  query: string;
  showClosed: boolean;
}

export interface TicketLike {
  code: string;
  title: string;
  requester: string;
  status: TileTicketStatus;
}

/** Closed tickets are hidden unless `showClosed` is on. The query matches id, title and requester. */
export function filterTickets<T extends TicketLike>(items: readonly T[], filter: TicketFilter): T[] {
  const open = filter.showClosed ? [...items] : items.filter((ticket) => ticket.status !== 'closed');
  return searchItems(open, filter.query.replace(/^#/, ''), (ticket) => [ticket.code, ticket.title, ticket.requester]);
}

/** Percent off, rounded. Zero when there is no list price or it is not higher than the price. */
export function discountPercent(price: number, listPrice?: number): number {
  if (!listPrice || listPrice <= price || listPrice <= 0) return 0;
  return Math.round(((listPrice - price) / listPrice) * 100);
}

export interface ProductFilter {
  query: string;
  discountedOnly: boolean;
  /** Empty string means every category. */
  category: string;
}

export interface ProductLike {
  name: string;
  category: string;
  price: number;
  listPrice?: number;
}

export function filterProducts<T extends ProductLike>(items: readonly T[], filter: ProductFilter): T[] {
  const byCategory = filter.category ? items.filter((product) => product.category === filter.category) : [...items];
  const byDiscount = filter.discountedOnly
    ? byCategory.filter((product) => discountPercent(product.price, product.listPrice) > 0)
    : byCategory;
  return searchItems(byDiscount, filter.query, (product) => [product.name, product.category]);
}

/** Distinct, non-empty values in first-seen order, for building a select. */
export function uniqueValues<T>(items: readonly T[], pick: (item: T) => string | undefined): string[] {
  return [...new Set(items.map((item) => (pick(item) ?? '').trim()).filter(Boolean))];
}

const DAY = 86_400_000;

/** True when the ISO date lies in the last 7 days, the last 30 days, or anywhere (`all`). Future dates do not count. */
export function inRange(iso: string, range: TileRange, now = Date.now()): boolean {
  if (range === 'all') return true;
  const time = Date.parse(iso);
  if (Number.isNaN(time) || time > now) return false;
  return now - time <= (range === 'week' ? 7 : 30) * DAY;
}

export interface TransactionFilter {
  pendingOnly: boolean;
  range: TileRange;
  now?: number;
}

export interface TransactionLike {
  status: TileTransactionStatus;
  at: string;
}

export function filterTransactions<T extends TransactionLike>(items: readonly T[], filter: TransactionFilter): T[] {
  return items.filter(
    (row) => (!filter.pendingOnly || row.status === 'pending') && inRange(row.at, filter.range, filter.now),
  );
}

export interface JobFilter {
  query: string;
  remoteOnly: boolean;
}

export interface JobLike {
  title: string;
  company: string;
  location: string;
  remote?: boolean;
}

export function filterJobs<T extends JobLike>(items: readonly T[], filter: JobFilter): T[] {
  const scoped = filter.remoteOnly ? items.filter((job) => job.remote) : [...items];
  return searchItems(scoped, filter.query, (job) => [job.title, job.company, job.location]);
}

/** Next number of visible tiles after a "load more" press. Never passes the total. */
export function nextVisible(visible: number, total: number, step: number): number {
  return Math.max(0, Math.min(total, visible + Math.max(1, step)));
}

export function visibleSlice<T>(items: readonly T[], visible: number): T[] {
  return items.slice(0, Math.max(0, visible));
}

/** Sum of amounts, rounded to cents. Failed rows are skipped. */
export function transactionTotal(items: readonly { amount: number; status: TileTransactionStatus }[]): number {
  const sum = items.filter((row) => row.status !== 'failed').reduce((total, row) => total + row.amount, 0);
  return Math.round(sum * 100) / 100;
}
