import {
  countText,
  formatAdd,
  formatBudget,
  parseSelection,
  safeAmount,
  sameSelection,
  segmentsOf,
  serializeSelection,
  shareOf,
  toggleSelected,
  totalOf,
  type BudgetLine,
} from './budget-board-model';

const LINES: readonly BudgetLine[] = [
  { id: 'pages', label: 'Pages', amount: 180, tone: 'violet' },
  { id: 'cms', label: 'CMS', amount: 120, tone: 'cyan' },
  { id: 'motion', label: 'Motion', amount: 240, tone: 'coral' },
  { id: 'seo', label: 'SEO', amount: 90, tone: 'good' },
];
const BASE: BudgetLine = { id: 'base', label: 'Base', amount: 450, tone: 'teal' };

describe('budget-board-model', () => {
  describe('toggleSelected', () => {
    it('adds an id that is off and removes one that is on', () => {
      expect([...toggleSelected(new Set(['a']), 'b')].sort()).toEqual(['a', 'b']);
      expect([...toggleSelected(new Set(['a', 'b']), 'a')]).toEqual(['b']);
    });

    it('never changes its input and also reads an array', () => {
      const before = new Set(['a']);
      toggleSelected(before, 'b');
      expect([...before]).toEqual(['a']);
      expect([...toggleSelected(['a'], 'a')]).toEqual([]);
    });
  });

  describe('totalOf', () => {
    it('adds the base and every selected line', () => {
      expect(totalOf(LINES, new Set(['pages', 'motion']), 450)).toBe(870);
      expect(totalOf(LINES, new Set(), 450)).toBe(450);
      expect(totalOf(LINES, new Set(['pages', 'cms', 'motion', 'seo']))).toBe(630);
    });

    it('ignores ids that are not lines and counts bad amounts as 0', () => {
      expect(totalOf(LINES, new Set(['nope']))).toBe(0);
      const dirty = [
        { id: 'a', amount: Number.NaN },
        { id: 'b', amount: -5 },
        { id: 'c', amount: 7 },
      ];
      expect(totalOf(dirty, new Set(['a', 'b', 'c']), Number.NaN)).toBe(7);
    });
  });

  describe('shareOf', () => {
    it('adds up to 100 even when the plain rounding would not', () => {
      expect(shareOf([1, 1, 1]).reduce((a, b) => a + b, 0)).toBe(100);
      expect(shareOf([1, 1, 1])).toEqual([34, 33, 33]);
      expect(shareOf([450, 180, 240]).reduce((a, b) => a + b, 0)).toBe(100);
      expect(shareOf([2, 3, 5, 7, 11, 13]).reduce((a, b) => a + b, 0)).toBe(100);
    });

    it('gives zeros, never NaN, for a zero or invalid total', () => {
      expect(shareOf([0, 0, 0])).toEqual([0, 0, 0]);
      expect(shareOf([])).toEqual([]);
      expect(shareOf([Number.NaN, -3])).toEqual([0, 0]);
      expect(shareOf([0, 5, 0])).toEqual([0, 100, 0]);
    });

    it('never gives a share to a line that adds nothing', () => {
      const shares = shareOf([0, 1, 1, 1]);
      expect(shares[0]).toBe(0);
      expect(shares.reduce((a, b) => a + b, 0)).toBe(100);
    });
  });

  describe('segmentsOf', () => {
    it('keeps every line in order with the base first and collapses the ones that are off', () => {
      const segments = segmentsOf(LINES, new Set(['pages', 'motion']), BASE);
      expect(segments.map((s) => s.id)).toEqual(['base', 'pages', 'cms', 'motion', 'seo']);
      expect(segments.map((s) => s.value)).toEqual([450, 180, 0, 240, 0]);
      expect(segments.map((s) => s.active)).toEqual([true, true, false, true, false]);
      expect(segments[0]!.base).toBe(true);
      expect(segments.reduce((sum, s) => sum + s.share, 0)).toBe(100);
      expect(segments[2]!.share).toBe(0);
    });

    it('works without a base and with nothing selected', () => {
      const none = segmentsOf(LINES, new Set());
      expect(none.every((s) => s.value === 0 && s.share === 0 && !s.active)).toBe(true);
      expect(segmentsOf(LINES, ['cms']).find((s) => s.id === 'cms')!.share).toBe(100);
    });

    it('keeps the base when every card is off', () => {
      const segments = segmentsOf(LINES, new Set(), BASE);
      expect(segments[0]!.share).toBe(100);
    });
  });

  describe('countText', () => {
    it('reads "selected / total"', () => {
      expect(countText(2, 4)).toBe('2 / 4');
      expect(countText(0, 6)).toBe('0 / 6');
    });

    it('holds the numbers to sensible whole values', () => {
      expect(countText(9, 4)).toBe('4 / 4');
      expect(countText(-1, 4)).toBe('0 / 4');
      expect(countText(Number.NaN, Number.NaN)).toBe('0 / 0');
      expect(countText(2.7, 4.2)).toBe('2 / 4');
    });
  });

  describe('money', () => {
    it('formats whole baht by default and other symbols on request', () => {
      expect(formatBudget(480000)).toBe('฿480,000');
      expect(formatBudget(870, '$')).toBe('$870');
      expect(formatBudget(Number.NaN)).toBe('฿0');
      expect(formatBudget(-20)).toBe('฿0');
      expect(formatAdd(180)).toBe('+฿180');
    });

    it('treats only positive finite numbers as amounts', () => {
      expect(safeAmount(5)).toBe(5);
      expect(safeAmount(-1)).toBe(0);
      expect(safeAmount(Number.POSITIVE_INFINITY)).toBe(0);
    });
  });

  describe('selection in the URL', () => {
    const order = ['a', 'b', 'c'];

    it('parses known ids, drops unknown and repeated ones', () => {
      expect([...parseSelection('a, c,zzz,a', order)]).toEqual(['a', 'c']);
    });

    it('uses the fallback only when there is no value at all', () => {
      expect([...parseSelection(null, order, ['b'])]).toEqual(['b']);
      expect([...parseSelection('', order, ['b'])]).toEqual([]);
      expect([...parseSelection(undefined, order, ['x', 'c'])]).toEqual(['c']);
    });

    it('writes ids in the order of the cards', () => {
      expect(serializeSelection(new Set(['c', 'a']), order)).toBe('a,c');
      expect(serializeSelection(new Set(), order)).toBe('');
    });

    it('compares selections without caring about order', () => {
      expect(sameSelection(new Set(['a', 'b']), ['b', 'a'])).toBe(true);
      expect(sameSelection(new Set(['a']), new Set(['a', 'b']))).toBe(false);
    });
  });
});
