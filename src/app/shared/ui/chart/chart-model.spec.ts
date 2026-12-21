import { deltaOf, formatCompact, formatMoney, niceMax, seriesTotal, shareOf } from './chart-model';

describe('chart-model', () => {
  it('computes a delta with direction', () => {
    expect(deltaOf(110, 100)).toEqual({ percent: 10, direction: 'up' });
    expect(deltaOf(97.9, 100)).toEqual({ percent: -2.1, direction: 'down' });
    expect(deltaOf(100, 100)).toEqual({ percent: 0, direction: 'flat' });
  });

  it('gives a flat delta for a zero or invalid baseline', () => {
    expect(deltaOf(5, 0).direction).toBe('flat');
    expect(deltaOf(NaN, 3).direction).toBe('flat');
  });

  it('formats compact numbers', () => {
    expect(formatCompact(0)).toBe('0');
    expect(formatCompact(950)).toBe('950');
    expect(formatCompact(1250)).toBe('1.3K');
    expect(formatCompact(2_400_000)).toBe('2.4M');
    expect(formatCompact(-1500)).toBe('-1.5K');
    expect(formatCompact(NaN)).toBe('0');
  });

  it('formats money', () => {
    expect(formatMoney(1278.45)).toBe('$1,278.45');
    expect(formatMoney(-5, '฿', 0)).toBe('-฿5');
    expect(formatMoney(NaN)).toBe('$0.00');
  });

  it('works out shares and totals', () => {
    expect(shareOf([50, 30, 20])).toEqual([50, 30, 20]);
    expect(shareOf([0, 0])).toEqual([0, 0]);
    expect(seriesTotal([10, -4, NaN, 5])).toBe(15);
  });

  it('rounds an axis maximum up', () => {
    expect(niceMax(87)).toBe(90);
    expect(niceMax(1180)).toBe(1500);
    expect(niceMax(0)).toBe(10);
  });
});
