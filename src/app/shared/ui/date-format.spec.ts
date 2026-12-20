import { formatDateTime, formatThaiDate } from './date-format';

describe('date-format', () => {
  it('omits midnight clock time for date-only values', () => {
    expect(formatDateTime('2026-12-09')).toBe('09/12/2026');
    expect(formatThaiDate('2026-12-09', true)).toBe('9 ธ.ค. 2026');
  });

  it('keeps clock time when the source includes a time', () => {
    expect(formatDateTime('2026-12-10T09:30:00')).toContain('09:30');
  });
});
