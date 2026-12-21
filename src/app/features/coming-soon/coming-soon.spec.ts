import { COMING_SOON_LAUNCH, countdownParts } from './countdown';

describe('countdownParts', () => {
  it('splits the remaining time into days, hours, minutes and seconds', () => {
    const now = 1_000_000;
    const target = now + ((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000;
    expect(countdownParts(target, now)).toEqual({ days: 2, hours: 3, minutes: 4, seconds: 5 });
  });

  it('never goes negative after the launch', () => {
    expect(countdownParts(1000, 5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });

  it('ticks down one second at a time with fake timers', () => {
    vi.useFakeTimers();
    vi.setSystemTime(COMING_SOON_LAUNCH - 3000);
    expect(countdownParts(COMING_SOON_LAUNCH, Date.now()).seconds).toBe(3);
    vi.advanceTimersByTime(1000);
    expect(countdownParts(COMING_SOON_LAUNCH, Date.now()).seconds).toBe(2);
    vi.useRealTimers();
  });
});
