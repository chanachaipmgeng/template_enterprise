import {
  dayKey,
  eventDays,
  eventsOn,
  formatDuration,
  groupByMonth,
  minutesBetween,
  sameDay,
  taskProgress,
} from './calendar-model';

describe('calendar-model', () => {
  it('compares days ignoring time', () => {
    expect(sameDay(new Date(2026, 11, 22, 9), new Date(2026, 11, 22, 23))).toBe(true);
    expect(sameDay(new Date(2026, 11, 22), new Date(2026, 11, 23))).toBe(false);
    expect(sameDay(null, new Date())).toBe(false);
  });

  it('builds a stable day key', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('filters items for a day and sorts by start time', () => {
    const items = [
      { id: 'b', date: new Date(2026, 11, 22), start: '13:00' },
      { id: 'a', date: new Date(2026, 11, 22), start: '09:00' },
      { id: 'c', date: new Date(2026, 11, 23), start: '08:00' },
    ];
    expect(eventsOn(items, new Date(2026, 11, 22)).map((item) => item.id)).toEqual(['a', 'b']);
    expect(eventsOn(items, null)).toEqual([]);
  });

  it('lists the days that have items', () => {
    const days = eventDays([{ date: new Date(2026, 11, 22) }, { date: new Date(2026, 11, 22) }, { date: new Date(2026, 11, 25) }]);
    expect(days.size).toBe(2);
    expect(days.has('2026-12-25')).toBe(true);
  });

  it('measures minutes between times', () => {
    expect(minutesBetween('09:00', '10:30')).toBe(90);
    expect(minutesBetween('10:00', '09:00')).toBe(0);
    expect(minutesBetween('x', '09:00')).toBe(0);
    expect(minutesBetween('09:00', '25:00')).toBe(0);
  });

  it('formats a duration', () => {
    const units = { hour: 'h', minute: 'm' };
    expect(formatDuration(90, units)).toBe('1h 30m');
    expect(formatDuration(60, units)).toBe('1h');
    expect(formatDuration(45, units)).toBe('45m');
    expect(formatDuration(0, units)).toBe('0m');
  });

  it('groups by month in date order', () => {
    const groups = groupByMonth([
      { id: 'c', date: new Date(2027, 0, 2) },
      { id: 'a', date: new Date(2026, 11, 5) },
      { id: 'b', date: new Date(2026, 11, 20) },
    ]);
    expect(groups.map((group) => group.key)).toEqual(['2026-12', '2027-01']);
    expect(groups[0]!.items.map((item) => item.id)).toEqual(['a', 'b']);
  });

  it('computes task progress', () => {
    expect(taskProgress([])).toBe(0);
    expect(taskProgress([{ done: true }, { done: false }, { done: true }, { done: false }])).toBe(50);
  });
});
