import { sameDay, startOfDay } from './date-model';

describe('date-model', () => {
  it('startOfDay drops the time and keeps the local day', () => {
    const day = startOfDay(new Date(2026, 11, 22, 18, 45, 10, 500));
    expect(day.getFullYear()).toBe(2026);
    expect(day.getMonth()).toBe(11);
    expect(day.getDate()).toBe(22);
    expect([day.getHours(), day.getMinutes(), day.getSeconds(), day.getMilliseconds()]).toEqual([0, 0, 0, 0]);
  });

  it('startOfDay does not change its input', () => {
    const input = new Date(2026, 0, 5, 12);
    startOfDay(input);
    expect(input.getHours()).toBe(12);
  });

  it('sameDay compares calendar days, not instants', () => {
    expect(sameDay(new Date(2026, 5, 1, 0, 0), new Date(2026, 5, 1, 23, 59))).toBe(true);
    expect(sameDay(new Date(2026, 5, 1, 23, 59), new Date(2026, 5, 2, 0, 0))).toBe(false);
  });

  it('sameDay is false when a date is missing', () => {
    expect(sameDay(null, new Date())).toBe(false);
    expect(sameDay(new Date(), undefined)).toBe(false);
  });
});
