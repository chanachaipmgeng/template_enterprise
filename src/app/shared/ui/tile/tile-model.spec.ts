import {
  discountPercent,
  filterJobs,
  filterProducts,
  filterTickets,
  filterTransactions,
  inRange,
  nextVisible,
  priorityTone,
  transactionTotal,
  uniqueValues,
  visibleSlice,
  type TileTicketStatus,
} from './tile-model';

const NOW = Date.parse('2026-12-22T12:00:00Z');
const daysAgo = (n: number) => new Date(NOW - n * 86_400_000).toISOString();

describe('tile-model', () => {
  it('hides closed tickets unless asked, and matches id, title and requester', () => {
    const tickets = [
      { code: '#98724', title: 'Update payment gateway', requester: 'Emma', status: 'open' as TileTicketStatus },
      { code: '#98727', title: 'Two-factor login', requester: 'Robert', status: 'closed' as TileTicketStatus },
    ];
    expect(filterTickets(tickets, { query: '', showClosed: false })).toHaveLength(1);
    expect(filterTickets(tickets, { query: '', showClosed: true })).toHaveLength(2);
    expect(filterTickets(tickets, { query: '#98727', showClosed: true })).toHaveLength(1);
    expect(filterTickets(tickets, { query: '98727', showClosed: false })).toHaveLength(0);
    expect(filterTickets(tickets, { query: 'emma', showClosed: false })).toHaveLength(1);
  });

  it('maps priority to a tone', () => {
    expect(priorityTone('high')).toBe('danger');
    expect(priorityTone('low')).toBe('success');
  });

  it('computes the discount percent', () => {
    expect(discountPercent(1099, 1199)).toBe(8);
    expect(discountPercent(559, 599)).toBe(7);
    expect(discountPercent(100, 100)).toBe(0);
    expect(discountPercent(100)).toBe(0);
    expect(discountPercent(120, 100)).toBe(0);
  });

  it('filters products by discount, category and query', () => {
    const products = [
      { name: 'iPhone', category: 'Phones', price: 90, listPrice: 100 },
      { name: 'Case', category: 'Phones', price: 10 },
      { name: 'Laptop', category: 'Computers', price: 500, listPrice: 600 },
    ];
    expect(filterProducts(products, { query: '', discountedOnly: true, category: '' }).map((p) => p.name)).toEqual([
      'iPhone',
      'Laptop',
    ]);
    expect(filterProducts(products, { query: '', discountedOnly: false, category: 'Phones' })).toHaveLength(2);
    expect(filterProducts(products, { query: 'lap', discountedOnly: true, category: 'Computers' })).toHaveLength(1);
    expect(filterProducts(products, { query: 'lap', discountedOnly: true, category: 'Phones' })).toHaveLength(0);
  });

  it('lists distinct values in first-seen order', () => {
    expect(uniqueValues([{ c: 'a' }, { c: 'b' }, { c: 'a' }, { c: '' }, {}], (x: { c?: string }) => x.c)).toEqual(['a', 'b']);
  });

  it('checks date ranges and ignores the future and bad dates', () => {
    expect(inRange(daysAgo(3), 'week', NOW)).toBe(true);
    expect(inRange(daysAgo(10), 'week', NOW)).toBe(false);
    expect(inRange(daysAgo(10), 'month', NOW)).toBe(true);
    expect(inRange(daysAgo(400), 'all', NOW)).toBe(true);
    expect(inRange(daysAgo(-2), 'month', NOW)).toBe(false);
    expect(inRange('not a date', 'week', NOW)).toBe(false);
  });

  it('filters transactions by pending and range', () => {
    const rows = [
      { status: 'completed' as const, at: daysAgo(1) },
      { status: 'pending' as const, at: daysAgo(2) },
      { status: 'pending' as const, at: daysAgo(20) },
    ];
    expect(filterTransactions(rows, { pendingOnly: false, range: 'week', now: NOW })).toHaveLength(2);
    expect(filterTransactions(rows, { pendingOnly: true, range: 'month', now: NOW })).toHaveLength(2);
    expect(filterTransactions(rows, { pendingOnly: true, range: 'week', now: NOW })).toHaveLength(1);
  });

  it('filters jobs by remote and query', () => {
    const jobs = [
      { title: 'Engineer', company: 'Nokia', location: 'USA', remote: true },
      { title: 'Developer', company: 'Delta', location: 'UK' },
    ];
    expect(filterJobs(jobs, { query: '', remoteOnly: true })).toHaveLength(1);
    expect(filterJobs(jobs, { query: 'delta', remoteOnly: false })).toHaveLength(1);
    expect(filterJobs(jobs, { query: 'delta', remoteOnly: true })).toHaveLength(0);
  });

  it('loads more tiles without passing the total', () => {
    expect(nextVisible(3, 10, 3)).toBe(6);
    expect(nextVisible(9, 10, 3)).toBe(10);
    expect(nextVisible(3, 10, 0)).toBe(4);
    expect(visibleSlice([1, 2, 3, 4], 2)).toEqual([1, 2]);
    expect(visibleSlice([1, 2], -1)).toEqual([]);
  });

  it('totals transactions and skips failed ones', () => {
    expect(
      transactionTotal([
        { amount: 25000, status: 'completed' },
        { amount: 15000.5, status: 'pending' },
        { amount: 999, status: 'failed' },
      ]),
    ).toBe(40000.5);
  });
});
