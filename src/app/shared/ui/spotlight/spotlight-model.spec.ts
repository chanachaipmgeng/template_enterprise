import {
  counterText,
  eventDateParts,
  formatSpotlightDate,
  indexOfId,
  keyToIndex,
  nextIndex,
  pad2,
  prevIndex,
  shouldAutoplay,
  sortNotices,
} from './spotlight-model';

describe('spotlight-model', () => {
  describe('pad2', () => {
    it('pads one digit and keeps two or more', () => {
      expect(pad2(1)).toBe('01');
      expect(pad2(12)).toBe('12');
      expect(pad2(123)).toBe('123');
    });

    it('turns what is not a number into 00', () => {
      expect(pad2(Number.NaN)).toBe('00');
      expect(pad2(Number.POSITIVE_INFINITY)).toBe('00');
    });
  });

  describe('nextIndex / prevIndex', () => {
    it('steps and wraps at both ends', () => {
      expect(nextIndex(0, 3)).toBe(1);
      expect(nextIndex(2, 3)).toBe(0);
      expect(prevIndex(2, 3)).toBe(1);
      expect(prevIndex(0, 3)).toBe(2);
    });

    it('stays on the only item of a single-item list', () => {
      expect(nextIndex(0, 1)).toBe(0);
      expect(prevIndex(0, 1)).toBe(0);
    });

    it('has no index for an empty list', () => {
      expect(nextIndex(0, 0)).toBe(-1);
      expect(prevIndex(0, 0)).toBe(-1);
    });

    it('starts from the ends when nothing is active yet', () => {
      expect(nextIndex(-1, 3)).toBe(0);
      expect(prevIndex(-1, 3)).toBe(2);
    });
  });

  describe('indexOfId', () => {
    const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

    it('finds an id', () => {
      expect(indexOfId(items, 'a')).toBe(0);
      expect(indexOfId(items, 'c')).toBe(2);
    });

    it('returns -1 for an unknown, empty or missing id and for an empty list', () => {
      expect(indexOfId(items, 'zzz')).toBe(-1);
      expect(indexOfId(items, '')).toBe(-1);
      expect(indexOfId(items, null)).toBe(-1);
      expect(indexOfId(items, undefined)).toBe(-1);
      expect(indexOfId([], 'a')).toBe(-1);
    });
  });

  describe('keyToIndex', () => {
    it('moves with the arrows and wraps', () => {
      expect(keyToIndex('ArrowDown', 0, 3)).toBe(1);
      expect(keyToIndex('ArrowDown', 2, 3)).toBe(0);
      expect(keyToIndex('ArrowUp', 0, 3)).toBe(2);
      expect(keyToIndex('ArrowUp', 2, 3)).toBe(1);
    });

    it('jumps to the ends with Home and End', () => {
      expect(keyToIndex('Home', 2, 4)).toBe(0);
      expect(keyToIndex('End', 0, 4)).toBe(3);
    });

    it('ignores other keys and an empty list', () => {
      expect(keyToIndex('a', 0, 3)).toBe(null);
      expect(keyToIndex('Tab', 0, 3)).toBe(null);
      expect(keyToIndex('ArrowDown', 0, 0)).toBe(null);
      expect(keyToIndex('Home', 0, 0)).toBe(null);
    });
  });

  describe('shouldAutoplay', () => {
    const base = { reduced: false, paused: false, intervalMs: 6000, count: 3 };

    it('runs when nothing stops it', () => {
      expect(shouldAutoplay(base)).toBe(true);
    });

    it('stops for reduced motion, a pause, a zero interval or fewer than two items', () => {
      expect(shouldAutoplay({ ...base, reduced: true })).toBe(false);
      expect(shouldAutoplay({ ...base, paused: true })).toBe(false);
      expect(shouldAutoplay({ ...base, intervalMs: 0 })).toBe(false);
      expect(shouldAutoplay({ ...base, intervalMs: -1 })).toBe(false);
      expect(shouldAutoplay({ ...base, count: 1 })).toBe(false);
      expect(shouldAutoplay({ ...base, count: 0 })).toBe(false);
    });
  });

  describe('counterText', () => {
    it('writes the position and the total with two digits', () => {
      expect(counterText(0, 3)).toBe('01 / 03');
      expect(counterText(2, 3)).toBe('03 / 03');
      expect(counterText(11, 12)).toBe('12 / 12');
    });

    it('handles an empty list and an index outside the list', () => {
      expect(counterText(0, 0)).toBe('00 / 00');
      expect(counterText(-1, 3)).toBe('01 / 03');
      expect(counterText(9, 3)).toBe('03 / 03');
    });
  });

  describe('eventDateParts', () => {
    const date = new Date(2027, 0, 15, 9, 30);

    it('gives the day, the short month and the short weekday in English', () => {
      const parts = eventDateParts(date, 'en');
      expect(parts.day).toBe('15');
      expect(parts.month).toBe('Jan');
      expect(parts.weekday).toBe('Fri');
    });

    it('writes the month and the weekday in Thai', () => {
      const parts = eventDateParts(date, 'th');
      expect(parts.day).toBe('15');
      expect(parts.month).toBe('ม.ค.');
      expect(parts.weekday).toMatch(/^ศ/);
    });

    it('gives empty parts for a missing or invalid date', () => {
      expect(eventDateParts(undefined, 'th')).toEqual({ day: '', month: '', weekday: '' });
      expect(eventDateParts(new Date('nope'), 'en')).toEqual({ day: '', month: '', weekday: '' });
    });
  });

  describe('formatSpotlightDate', () => {
    it('writes a full date with a Gregorian year', () => {
      const date = new Date(2026, 11, 22);
      expect(formatSpotlightDate(date, 'th')).toBe('22 ธ.ค. 2026');
      expect(formatSpotlightDate(date, 'en')).toContain('2026');
    });

    it('is empty without a date', () => {
      expect(formatSpotlightDate(undefined, 'th')).toBe('');
    });
  });

  describe('sortNotices', () => {
    const old = new Date(2026, 10, 1);
    const mid = new Date(2026, 11, 1);
    const fresh = new Date(2026, 11, 20);

    it('puts pinned first, then the newest', () => {
      const sorted = sortNotices([
        { id: 'old', date: old },
        { id: 'pin-old', date: old, pinned: true },
        { id: 'fresh', date: fresh },
        { id: 'pin-fresh', date: fresh, pinned: true },
        { id: 'mid', date: mid },
      ]);
      expect(sorted.map((n) => n.id)).toEqual(['pin-fresh', 'pin-old', 'fresh', 'mid', 'old']);
    });

    it('puts a notice without a date after the dated ones and keeps ties in input order', () => {
      const sorted = sortNotices([
        { id: 'none-1' },
        { id: 'dated', date: old },
        { id: 'none-2' },
        { id: 'same-1', date: mid },
        { id: 'same-2', date: mid },
      ]);
      expect(sorted.map((n) => n.id)).toEqual(['same-1', 'same-2', 'dated', 'none-1', 'none-2']);
    });

    it('does not change the input and copes with an empty list', () => {
      const input = [
        { id: 'a', date: old },
        { id: 'b', date: fresh },
      ];
      sortNotices(input);
      expect(input.map((n) => n.id)).toEqual(['a', 'b']);
      expect(sortNotices([])).toEqual([]);
    });
  });
});
