import {
  countBy,
  grantedCount,
  invoiceTotals,
  percentOfTarget,
  permissionRows,
  roleField,
  repScoreTone,
  togglePermission,
  withRank,
  type GridInvoice,
  type GridRep,
} from './grid-model';

const invoice = (total: number, status: string): GridInvoice => ({
  code: 'INV',
  customer: 'x',
  email: 'x@example.com',
  date: '2026-01-01',
  item: 'x',
  quantity: 1,
  total,
  status,
  due: '2026-02-01',
  method: 'x',
});

describe('grid-model', () => {
  it('sums invoices by paid and pending', () => {
    const totals = invoiceTotals([invoice(100, 'ชำระแล้ว'), invoice(50, 'รอชำระ'), invoice(25, 'เกินกำหนด')]);
    expect(totals).toEqual({ paid: 100, pending: 75, total: 175, count: 3 });
    expect(invoiceTotals([])).toEqual({ paid: 0, pending: 0, total: 0, count: 0 });
  });

  it('computes percent of target within 0-100', () => {
    expect(percentOfTarget(220, 1000)).toBe(22);
    expect(percentOfTarget(2000, 1000)).toBe(100);
    expect(percentOfTarget(10, 0)).toBe(0);
    expect(percentOfTarget(-5, 100)).toBe(0);
  });

  it('classes a score', () => {
    expect(repScoreTone(92)).toBe('good');
    expect(repScoreTone(65)).toBe('warn');
    expect(repScoreTone(40)).toBe('bad');
  });

  it('ranks reps by revenue and keeps input order', () => {
    const reps: GridRep[] = [
      { name: 'a', revenue: 100, deals: 1, target: 200, winRate: 50, score: 50 },
      { name: 'b', revenue: 300, deals: 2, target: 300, winRate: 60, score: 70 },
      { name: 'c', revenue: 200, deals: 3, target: 400, winRate: 70, score: 90 },
    ];
    const ranked = withRank(reps);
    expect(ranked.map((rep) => rep.name)).toEqual(['a', 'b', 'c']);
    expect(ranked.map((rep) => rep.rank)).toEqual([3, 1, 2]);
    expect(ranked.map((rep) => rep.percent)).toEqual([50, 100, 50]);
  });

  it('flattens permission groups and toggles a cell', () => {
    const roles = [
      { id: 'admin', label: 'Admin' },
      { id: 'staff', label: 'Staff' },
    ];
    const rows = permissionRows(
      [{ id: 'user', label: 'Users', items: [{ id: 'view', label: 'View', roles: ['admin', 'staff'] }, { id: 'edit', label: 'Edit', roles: ['admin'] }] }],
      roles,
    );
    expect(rows).toHaveLength(2);
    expect(rows[0]![roleField('staff')]).toBe(true);
    expect(rows[1]![roleField('staff')]).toBe(false);
    expect(grantedCount(rows, 'admin')).toBe(2);

    const next = togglePermission(rows, 'user.edit', 'staff');
    expect(next[1]![roleField('staff')]).toBe(true);
    expect(rows[1]![roleField('staff')]).toBe(false);
    expect(grantedCount(next, 'staff')).toBe(2);
  });

  it('counts by key', () => {
    expect(countBy(['a', 'b', 'a'], (value) => value)).toEqual({ a: 2, b: 1 });
  });
});
