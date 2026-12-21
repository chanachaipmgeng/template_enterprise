import {
  addItem,
  countByTab,
  dayHeading,
  filterItems,
  groupByDay,
  markAllRead,
  markRead,
  removeItem,
  resolveItem,
  unreadCount,
  uploadPercent,
  type NotificationItem,
} from './notification-model';

const ITEMS: NotificationItem[] = [
  { id: 'a', title: 'A', tags: ['following'], at: '2026-12-22T09:00:00' },
  { id: 'b', title: 'B', read: true, at: '2026-12-22T08:00:00' },
  { id: 'c', title: 'C', tags: ['archive'], at: '2026-12-20T08:00:00' },
  { id: 'd', title: 'D' },
];

describe('notification-model', () => {
  it('keeps archived items out of the all tab', () => {
    expect(filterItems(ITEMS).map((item) => item.id)).toEqual(['a', 'b', 'd']);
    expect(filterItems(ITEMS, { tab: 'archive' }).map((item) => item.id)).toEqual(['c']);
    expect(filterItems(ITEMS, { tab: 'following' }).map((item) => item.id)).toEqual(['a']);
  });

  it('filters unread only', () => {
    expect(filterItems(ITEMS, { unreadOnly: true }).map((item) => item.id)).toEqual(['a', 'd']);
  });

  it('counts unread per tab', () => {
    expect(unreadCount(ITEMS)).toBe(2);
    expect(countByTab(ITEMS, ['all', 'following', 'archive'])).toEqual({ all: 2, following: 1, archive: 1 });
  });

  it('marks one item or a whole tab as read without changing the input', () => {
    const one = markRead(ITEMS, 'a');
    expect(one.find((item) => item.id === 'a')?.read).toBe(true);
    expect(ITEMS[0]!.read).toBeUndefined();
    const all = markAllRead(ITEMS, 'all');
    expect(unreadCount(all)).toBe(0);
    expect(all.find((item) => item.id === 'c')?.read).toBeUndefined();
    expect(unreadCount(markAllRead(ITEMS), 'archive')).toBe(0);
  });

  it('adds the newest item first, replaces the same id and respects the limit', () => {
    const added = addItem(ITEMS, { id: 'n', title: 'N' });
    expect(added[0]!.id).toBe('n');
    expect(addItem(added, { id: 'a', title: 'A2' }).filter((item) => item.id === 'a')).toHaveLength(1);
    expect(addItem(ITEMS, { id: 'x', title: 'X' }, 2)).toHaveLength(2);
  });

  it('removes an item', () => {
    expect(removeItem(ITEMS, 'a').map((item) => item.id)).toEqual(['b', 'c', 'd']);
  });

  it('resolves a request', () => {
    const items = resolveItem(
      [{ id: 'r', title: 'R', text: 'Wants access', actions: [{ id: 'ok', label: 'Accept' }] }],
      'r',
      'Accepted',
    );
    expect(items[0]!.actions).toBeUndefined();
    expect(items[0]!.read).toBe(true);
    expect(items[0]!.text).toBe('Wants access · Accepted');
  });

  it('groups by local day, newest first, undated last', () => {
    const groups = groupByDay(ITEMS);
    expect(groups.map((group) => group.key)).toEqual(['2026-12-22', '2026-12-20', 'undated']);
    expect(groups[0]!.items).toHaveLength(2);
  });

  it('names today and yesterday', () => {
    const now = new Date('2026-12-22T12:00:00').getTime();
    expect(dayHeading('2026-12-22', now, 'en')).toBe('Today');
    expect(dayHeading('2026-12-21', now, 'en')).toBe('Yesterday');
    expect(dayHeading('undated', now, 'en')).toBe('');
    expect(dayHeading('2026-12-01', now, 'en')).toContain('2026');
  });

  it('holds upload percent between 0 and 100', () => {
    expect(uploadPercent(50, 100)).toBe(50);
    expect(uploadPercent(120, 100)).toBe(100);
    expect(uploadPercent(-1, 100)).toBe(0);
    expect(uploadPercent(5, 0)).toBe(0);
  });
});
