import {
  badgeCount,
  cartTotals,
  clampQty,
  lineTotal,
  moveItem,
  removeLine,
  searchItems,
  setQty,
  toggleId,
  unreadRows,
  type CartLine,
} from './list-model';

describe('list-model', () => {
  it('toggles an id in and out', () => {
    expect(toggleId(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleId(['a', 'b'], 'a')).toEqual(['b']);
  });

  it('moves items without changing the input', () => {
    const input = ['a', 'b', 'c', 'd'];
    expect(moveItem(input, 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(moveItem(input, 3, 1)).toEqual(['a', 'd', 'b', 'c']);
    expect(input).toEqual(['a', 'b', 'c', 'd']);
  });

  it('clamps the target and ignores a bad source', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 9)).toEqual(['b', 'c', 'a']);
    expect(moveItem(['a', 'b', 'c'], 2, -4)).toEqual(['c', 'a', 'b']);
    expect(moveItem(['a', 'b'], 5, 0)).toEqual(['a', 'b']);
  });

  it('searches on any field, ignoring case and spaces around the query', () => {
    const rows = [{ name: 'Thailand', code: '+66' }, { name: 'Albania', code: '+355' }];
    const pick = (row: { name: string; code: string }) => [row.name, row.code];
    expect(searchItems(rows, '  thai ', pick).map((row) => row.name)).toEqual(['Thailand']);
    expect(searchItems(rows, '355', pick).map((row) => row.name)).toEqual(['Albania']);
    expect(searchItems(rows, '', pick)).toHaveLength(2);
    expect(searchItems(rows, 'zzz', pick)).toEqual([]);
  });

  it('counts unread rows and formats the chip', () => {
    expect(unreadRows([{ read: true }, {}, { read: false }])).toBe(2);
    expect(badgeCount(7)).toBe('7');
    expect(badgeCount(120)).toBe('99+');
    expect(badgeCount(-3)).toBe('0');
  });

  it('clamps the quantity', () => {
    expect(clampQty(0)).toBe(1);
    expect(clampQty(250)).toBe(99);
    expect(clampQty(2.9)).toBe(2);
    expect(clampQty(Number.NaN)).toBe(1);
  });

  it('prices a line after its discount', () => {
    expect(lineTotal({ id: 'a', price: 150, qty: 2, discount: 10 })).toBe(270);
    expect(lineTotal({ id: 'a', price: 99.99, qty: 3 })).toBe(299.97);
    expect(lineTotal({ id: 'a', price: 10, qty: 1, discount: 500 })).toBe(0);
  });

  it('totals a cart', () => {
    const lines: CartLine[] = [
      { id: 'a', price: 150, qty: 1, discount: 10 },
      { id: 'b', price: 180, qty: 2 },
    ];
    expect(cartTotals(lines)).toEqual({ count: 3, subtotal: 510, saved: 15, total: 495 });
    expect(cartTotals([])).toEqual({ count: 0, subtotal: 0, saved: 0, total: 0 });
  });

  it('sets a quantity and removes a line', () => {
    const lines: CartLine[] = [{ id: 'a', price: 1, qty: 1 }, { id: 'b', price: 2, qty: 2 }];
    expect(setQty(lines, 'b', 0).find((line) => line.id === 'b')?.qty).toBe(1);
    expect(setQty(lines, 'a', 5).find((line) => line.id === 'a')?.qty).toBe(5);
    expect(removeLine(lines, 'a').map((line) => line.id)).toEqual(['b']);
  });
});
