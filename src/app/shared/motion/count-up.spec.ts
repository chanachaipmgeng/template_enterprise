import { formatCountValue, parseCountValue } from './count-up';

describe('count-up parsing', () => {
  it('reads plain numbers', () => {
    expect(parseCountValue('1472')).toEqual({ prefix: '', suffix: '', value: 1472, decimals: 0, grouped: false });
    expect(parseCountValue(48)?.value).toBe(48);
  });

  it('reads grouping, decimals, prefix and suffix', () => {
    expect(parseCountValue('1,472')).toMatchObject({ value: 1472, grouped: true });
    expect(parseCountValue('4.8')).toMatchObject({ value: 4.8, decimals: 1 });
    expect(parseCountValue('92%')).toMatchObject({ value: 92, suffix: '%' });
    expect(parseCountValue('฿1,279.00')).toMatchObject({ prefix: '฿', value: 1279, decimals: 2, grouped: true });
    expect(parseCountValue('-12.5%')).toMatchObject({ value: -12.5, suffix: '%' });
  });

  it('leaves text that is not one number alone', () => {
    expect(parseCountValue('')).toBeNull();
    expect(parseCountValue('—')).toBeNull();
    expect(parseCountValue('2026-12')).toBeNull();
    expect(parseCountValue('1/5')).toBeNull();
  });

  it('formats in the same shape as the source', () => {
    const parts = parseCountValue('฿1,279.00')!;
    expect(formatCountValue(parts, 640.5)).toBe('฿640.50');
    expect(formatCountValue(parts, 12345)).toBe('฿12,345.00');
    expect(formatCountValue(parseCountValue('92%')!, 45.6)).toBe('46%');
  });
});
