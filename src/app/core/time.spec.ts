import { HOUR_MS, MINUTE_MS, isoAgo } from './time';

describe('isoAgo', () => {
  it('counts minutes back from the given moment by default', () => {
    const now = Date.UTC(2026, 11, 22, 12, 0, 0);
    expect(isoAgo(5, MINUTE_MS, now)).toBe('2026-12-22T11:55:00.000Z');
  });

  it('takes another unit', () => {
    const now = Date.UTC(2026, 11, 22, 12, 0, 0);
    expect(isoAgo(2, HOUR_MS, now)).toBe('2026-12-22T10:00:00.000Z');
  });

  it('defaults to the present', () => {
    const before = Date.now();
    const stamp = Date.parse(isoAgo(0));
    expect(stamp).toBeGreaterThanOrEqual(before);
    expect(stamp).toBeLessThanOrEqual(Date.now());
  });
});
