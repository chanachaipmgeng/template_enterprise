import { formatBaht, formatCompact, formatCount, formatMoney, formatScore } from './format';

describe('format', () => {
  it('formatCompact shortens thousands, millions and billions', () => {
    expect(formatCompact(999)).toBe('999');
    expect(formatCompact(1250)).toBe('1.3K');
    expect(formatCompact(2_400_000)).toBe('2.4M');
    expect(formatCompact(3_000_000_000)).toBe('3B');
    expect(formatCompact(-1500)).toBe('-1.5K');
    expect(formatCompact(Number.NaN)).toBe('0');
  });

  it('formatMoney groups digits, fixes decimals and puts the sign first', () => {
    expect(formatMoney(1278.4)).toBe('$1,278.40');
    expect(formatMoney(-5, '฿', 0)).toBe('-฿5');
    expect(formatMoney(Number.NaN)).toBe('$0.00');
  });

  it('formatBaht always shows two decimals', () => {
    expect(formatBaht(1279)).toBe('฿1,279.00');
  });

  it('formatCount groups whole numbers and never goes below zero', () => {
    expect(formatCount(1280.9)).toBe('1,280');
    expect(formatCount(-4)).toBe('0');
  });

  it('formatScore fixes the decimals and treats bad numbers as zero', () => {
    expect(formatScore(4.55)).toBe('4.5');
    expect(formatScore(4, 2)).toBe('4.00');
    expect(formatScore(Number.NaN)).toBe('0.0');
  });
});
