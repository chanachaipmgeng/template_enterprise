import { clockLabel, dayOffset, greetingSlot, isPortalTab } from './portal-model';

describe('portal-model', () => {
  it('picks a greeting from the hour', () => {
    expect(greetingSlot(0)).toBe('morning');
    expect(greetingSlot(11)).toBe('morning');
    expect(greetingSlot(12)).toBe('afternoon');
    expect(greetingSlot(16)).toBe('afternoon');
    expect(greetingSlot(17)).toBe('evening');
    expect(greetingSlot(23)).toBe('evening');
  });

  it('wraps hours outside 0–23 and falls back on a bad hour', () => {
    expect(greetingSlot(24)).toBe('morning');
    expect(greetingSlot(-1)).toBe('evening');
    expect(greetingSlot(Number.NaN)).toBe('morning');
  });

  it('accepts only the desk tabs', () => {
    expect(isPortalTab('home')).toBe(true);
    expect(isPortalTab('overview')).toBe(true);
    expect(isPortalTab('leave')).toBe(true);
    expect(isPortalTab('docs')).toBe(true);
    expect(isPortalTab('chat')).toBe(false);
    expect(isPortalTab('')).toBe(false);
  });

  it('counts a day offset from midnight', () => {
    const base = new Date(2026, 11, 23, 15, 40);
    const next = dayOffset(base, 2);
    expect(next.getFullYear()).toBe(2026);
    expect(next.getMonth()).toBe(11);
    expect(next.getDate()).toBe(25);
    expect(next.getHours()).toBe(0);
  });

  it('formats a clock time with two digits', () => {
    expect(clockLabel(new Date(2026, 0, 1, 8, 5))).toBe('08:05');
    expect(clockLabel(new Date(2026, 0, 1, 17, 30))).toBe('17:30');
  });
});
