import {
  DATE_RANGE_PRESETS,
  activeFilterCount,
  emptyFilters,
  nextTabIndex,
  overflowCount,
  resolveRangePreset,
} from './header-model';

describe('header-model', () => {
  describe('nextTabIndex', () => {
    const tabs = [{}, { disabled: true }, {}, {}];

    it('moves right and skips disabled tabs', () => {
      expect(nextTabIndex(0, 'ArrowRight', tabs)).toBe(2);
    });

    it('wraps in both directions', () => {
      expect(nextTabIndex(3, 'ArrowRight', tabs)).toBe(0);
      expect(nextTabIndex(0, 'ArrowLeft', tabs)).toBe(3);
    });

    it('jumps to the first and last enabled tab', () => {
      expect(nextTabIndex(2, 'Home', [{ disabled: true }, {}, {}])).toBe(1);
      expect(nextTabIndex(0, 'End', [{}, {}, { disabled: true }])).toBe(1);
    });

    it('ignores other keys and empty strips', () => {
      expect(nextTabIndex(1, 'Enter', tabs)).toBe(1);
      expect(nextTabIndex(0, 'ArrowRight', [])).toBe(0);
    });

    it('stays put when nothing else is enabled', () => {
      expect(nextTabIndex(0, 'ArrowRight', [{}, { disabled: true }])).toBe(0);
    });
  });

  describe('resolveRangePreset', () => {
    const now = new Date(2026, 11, 21, 15, 30);

    it('resolves today and rolling windows', () => {
      expect(resolveRangePreset('today', now)).toEqual({ start: new Date(2026, 11, 21), end: new Date(2026, 11, 21) });
      expect(resolveRangePreset('last7', now)?.start).toEqual(new Date(2026, 11, 15));
      expect(resolveRangePreset('last30', now)?.start).toEqual(new Date(2026, 10, 22));
    });

    it('resolves calendar months', () => {
      expect(resolveRangePreset('thisMonth', now)).toEqual({ start: new Date(2026, 11, 1), end: new Date(2026, 11, 31) });
      expect(resolveRangePreset('lastMonth', now)).toEqual({ start: new Date(2026, 10, 1), end: new Date(2026, 10, 30) });
    });

    it('rolls January back to the previous year', () => {
      const january = new Date(2027, 0, 10);
      expect(resolveRangePreset('lastMonth', january)).toEqual({ start: new Date(2026, 11, 1), end: new Date(2026, 11, 31) });
    });

    it('returns null for custom and unknown ids', () => {
      expect(resolveRangePreset('custom', now)).toBeNull();
      expect(resolveRangePreset('nope', now)).toBeNull();
      expect(DATE_RANGE_PRESETS.some((preset) => preset.id === 'custom')).toBe(true);
    });
  });

  describe('filters', () => {
    it('counts only filters that have a value', () => {
      expect(activeFilterCount({ a: 'x', b: '', c: '  ', d: null, e: undefined })).toBe(1);
    });

    it('builds a cleared set', () => {
      expect(emptyFilters(['a', 'b'])).toEqual({ a: '', b: '' });
      expect(activeFilterCount(emptyFilters(['a', 'b']))).toBe(0);
    });
  });

  it('computes the avatar overflow', () => {
    expect(overflowCount(5, 3)).toBe(2);
    expect(overflowCount(2, 3)).toBe(0);
  });
});
