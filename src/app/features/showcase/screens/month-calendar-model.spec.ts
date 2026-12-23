import {
  agendaEvents,
  awayOn,
  cellPreview,
  deadlinesInWeek,
  draftIssues,
  endTime,
  eventsInMonth,
  eventsOfKinds,
  groupAgenda,
  monthGrid,
  nextEvent,
  parseDay,
  toggleKind,
  weekEvents,
  type MonthCalEvent,
  type MonthCalKind,
} from './month-calendar-model';

const TODAY = new Date(2026, 11, 23);

function event(partial: Partial<MonthCalEvent> & Pick<MonthCalEvent, 'id' | 'date' | 'kind'>): MonthCalEvent {
  return {
    title: partial.title ?? partial.id,
    start: partial.start ?? '10:00',
    hours: partial.hours ?? 1,
    ...partial,
  };
}

const rows: MonthCalEvent[] = [
  event({ id: 'today-late', date: TODAY, kind: 'review', start: '14:00', title: 'ทบทวนงบ' }),
  event({ id: 'today-early', date: TODAY, kind: 'meeting', start: '10:00', title: 'ประชุมทีม' }),
  event({ id: 'leave', date: TODAY, kind: 'leave', start: '09:00', title: 'วิภา ลา', person: 'วิภา' }),
  event({ id: 'deadline', date: new Date(2026, 11, 25), kind: 'deadline', title: 'ส่งรายงาน' }),
  event({ id: 'next-month', date: new Date(2027, 0, 6), kind: 'meeting', title: 'ประชุมปีใหม่' }),
  event({ id: 'past', date: new Date(2026, 11, 20), kind: 'meeting', title: 'วางแผนสปรินต์' }),
  event({ id: 'old', date: new Date(2026, 9, 1), kind: 'deadline', title: 'เก่าเกินช่วง' }),
];

const ALL = new Set<MonthCalKind>(['meeting', 'training', 'deadline', 'payroll', 'leave', 'review']);

describe('month-calendar-model', () => {
  it('builds six Monday-first weeks and keeps events on their day', () => {
    const grid = monthGrid(new Date(2026, 11, 1), TODAY, rows);
    expect(grid).toHaveLength(42);
    expect(grid[0]?.key).toBe('2026-11-30');
    expect(grid[0]?.inMonth).toBe(false);
    const today = grid.find((cell) => cell.key === '2026-12-23');
    expect(today?.today).toBe(true);
    expect(today?.events.map((item) => item.id)).toEqual(['leave', 'today-early', 'today-late']);
    expect(eventsInMonth(rows, TODAY).map((item) => item.id)).toEqual([
      'today-late',
      'today-early',
      'leave',
      'deadline',
      'past',
    ]);
  });

  it('filters kinds and previews two titles with the leftover count', () => {
    const onlyMeetings = eventsOfKinds(rows, new Set<MonthCalKind>(['meeting']));
    expect(onlyMeetings.map((item) => item.id)).toEqual(['past', 'today-early', 'next-month']);
    expect(eventsOfKinds(rows, new Set()).length).toBe(0);
    const preview = cellPreview(onlyMeetings, 2);
    expect(preview.shown.map((item) => item.id)).toEqual(['past', 'today-early']);
    expect(preview.extra).toBe(1);
    expect([...toggleKind(ALL, 'leave')].includes('leave')).toBe(false);
  });

  it('summarises the week, leave, deadlines and the next event', () => {
    expect(weekEvents(rows, TODAY).map((item) => item.id)).toEqual(['leave', 'today-early', 'today-late', 'deadline']);
    expect(awayOn(rows, TODAY).map((item) => item.person)).toEqual(['วิภา']);
    expect(deadlinesInWeek(rows, TODAY).map((item) => item.id)).toEqual(['deadline']);
    expect(nextEvent(rows, TODAY)?.id).toBe('leave');
  });

  it('lists upcoming and past agenda groups inside six weeks', () => {
    expect(agendaEvents(rows, TODAY, 'upcoming').map((item) => item.id)).toEqual([
      'leave',
      'today-early',
      'today-late',
      'deadline',
      'next-month',
    ]);
    expect(agendaEvents(rows, TODAY, 'past').map((item) => item.id)).toEqual(['past']);
    expect(groupAgenda(agendaEvents(rows, TODAY, 'upcoming')).map((group) => group.key)).toEqual([
      '2026-12-23',
      '2026-12-25',
      '2027-01-06',
    ]);
  });

  it('rejects an incomplete draft and accepts a full one', () => {
    expect(draftIssues({ title: ' ', kind: 'meeting', date: '2026-12-23', start: '10:00', hours: '1' })).toEqual([
      'title',
    ]);
    expect(draftIssues({ title: 'นัดใหม่', kind: 'film', date: '2026-02-31', start: '25:00', hours: '0' })).toEqual([
      'kind',
      'date',
      'start',
      'hours',
    ]);
    expect(draftIssues({ title: 'นัดใหม่', kind: 'training', date: '2026-12-24', start: '09:30', hours: '1.5' })).toEqual(
      [],
    );
    expect(parseDay('2026-12-23')?.getDate()).toBe(23);
    expect(endTime('10:00', 1.5)).toBe('11:30');
  });
});
