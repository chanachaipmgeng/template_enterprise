/** Pure helpers for the notification blocks. No Angular imports, so they are easy to unit test. */

export type NotificationTone = 'info' | 'success' | 'warning' | 'error';

/** Names of the small line icons drawn by `app-notification-glyph`. */
export type NotificationGlyphName =
  | 'bell'
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'check'
  | 'close'
  | 'upload'
  | 'file'
  | 'mail'
  | 'message'
  | 'sparkle'
  | 'gift'
  | 'card'
  | 'user'
  | 'phone';

export interface NotificationAction {
  id: string;
  label: string;
  /** `primary` is filled, `flat` is text only. */
  kind?: 'primary' | 'flat';
}

export interface NotificationItem {
  id: string;
  title: string;
  text?: string;
  /** When it happened, as an ISO date. Shown as relative time and used for day groups. */
  at?: string;
  /** Fixed time text such as "1:12 pm". Wins over `at` when set. */
  timeLabel?: string;
  read?: boolean;
  /** Tab ids the item belongs to besides `all`. The tag `archive` takes it out of `all`. */
  tags?: readonly string[];
  tone?: NotificationTone;
  glyph?: NotificationGlyphName;
  /** Name of the person who caused it. Shows an initials avatar instead of an icon chip. */
  person?: string;
  actions?: readonly NotificationAction[];
  /** Text of a quiet link under the message, for example "View details". */
  link?: string;
}

export interface NotificationFilter {
  /** Tab id. `all` (default) shows everything that is not archived. */
  tab?: string;
  unreadOnly?: boolean;
}

export const ALL_TAB = 'all';
export const ARCHIVE_TAG = 'archive';

export function isUnread(item: NotificationItem): boolean {
  return !item.read;
}

/** Items of one tab, optionally only the unread ones. */
export function filterItems(items: readonly NotificationItem[], filter: NotificationFilter = {}): NotificationItem[] {
  const tab = filter.tab ?? ALL_TAB;
  return items.filter((item) => {
    const tags = item.tags ?? [];
    const inTab = tab === ALL_TAB ? !tags.includes(ARCHIVE_TAG) : tags.includes(tab);
    return inTab && (!filter.unreadOnly || isUnread(item));
  });
}

export function unreadCount(items: readonly NotificationItem[], tab: string = ALL_TAB): number {
  return filterItems(items, { tab, unreadOnly: true }).length;
}

/** Unread count for each tab id, for the number next to a tab label. */
export function countByTab(items: readonly NotificationItem[], tabs: readonly string[]): Record<string, number> {
  const result: Record<string, number> = {};
  for (const tab of tabs) result[tab] = unreadCount(items, tab);
  return result;
}

export function markRead(items: readonly NotificationItem[], id: string): NotificationItem[] {
  return items.map((item) => (item.id === id && !item.read ? { ...item, read: true } : item));
}

/** Marks every item of a tab as read. Without a tab, every item. */
export function markAllRead(items: readonly NotificationItem[], tab?: string): NotificationItem[] {
  const ids = new Set((tab ? filterItems(items, { tab }) : items).map((item) => item.id));
  return items.map((item) => (ids.has(item.id) && !item.read ? { ...item, read: true } : item));
}

export function removeItem(items: readonly NotificationItem[], id: string): NotificationItem[] {
  return items.filter((item) => item.id !== id);
}

/** Puts a new item first. An item with the same id is replaced. Only the newest `limit` items stay. */
export function addItem(items: readonly NotificationItem[], item: NotificationItem, limit = 50): NotificationItem[] {
  return [item, ...items.filter((existing) => existing.id !== item.id)].slice(0, Math.max(1, limit));
}

/** Ends the choice on a request: the buttons go away, the item is read and the answer is added to the text. */
export function resolveItem(items: readonly NotificationItem[], id: string, answer: string): NotificationItem[] {
  return items.map((item) =>
    item.id === id
      ? { ...item, read: true, actions: undefined, text: item.text ? `${item.text} · ${answer}` : answer }
      : item,
  );
}

export interface NotificationDayGroup {
  /** Local date as YYYY-MM-DD, or `undated`. */
  key: string;
  items: NotificationItem[];
}

function localDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Groups items by local day, newest day first. Items without a date go last. */
export function groupByDay(items: readonly NotificationItem[]): NotificationDayGroup[] {
  const groups = new Map<string, NotificationItem[]>();
  for (const item of items) {
    const time = item.at ? new Date(item.at) : null;
    const key = time && !Number.isNaN(time.getTime()) ? localDayKey(time) : 'undated';
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a === 'undated' ? 1 : b === 'undated' ? -1 : b.localeCompare(a)))
    .map(([key, list]) => ({ key, items: list }));
}

/** "Today", "Yesterday" or a short date for a group key from `groupByDay`. */
export function dayHeading(key: string, now: number, locale: 'th' | 'en'): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(key) ? new Date(`${key}T00:00:00`) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((date.getTime() - today.getTime()) / 86_400_000);
  const tag = locale === 'en' ? 'en' : 'th';
  if (diff === 0 || diff === -1) {
    const text = new Intl.RelativeTimeFormat(tag, { numeric: 'auto' }).format(diff, 'day');
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  return date.toLocaleDateString(locale === 'en' ? 'en-GB' : 'th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Whole percent of an upload, held between 0 and 100. */
export function uploadPercent(loaded: number, total: number): number {
  if (!Number.isFinite(loaded) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((loaded / total) * 100)));
}
