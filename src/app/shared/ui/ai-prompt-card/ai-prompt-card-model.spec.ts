import { bumpUses, fillText, filterPrompts, savedCount, toggleChoice, toggleSaved, type PromptCardItem } from './ai-prompt-card-model';

const ITEMS: PromptCardItem[] = [
  { id: 'a', title: 'Linux terminal', text: 'Act as a terminal', glyph: 'code', uses: 3, saved: true },
  { id: 'b', title: 'ไกด์ท่องเที่ยว', text: 'แนะนำสถานที่และอาหารท้องถิ่น', glyph: 'compass', saved: false },
  { id: 'c', title: 'Debater', text: 'Argue both sides of a topic', glyph: 'chat' },
];

describe('ai-prompt-card-model', () => {
  describe('toggleChoice', () => {
    it('chooses a card and clears it when chosen again', () => {
      expect(toggleChoice('', 'a')).toBe('a');
      expect(toggleChoice('b', 'a')).toBe('a');
      expect(toggleChoice('a', 'a')).toBe('');
    });
  });

  describe('filterPrompts', () => {
    it('returns everything for an empty query', () => {
      expect(filterPrompts(ITEMS, '').length).toBe(3);
      expect(filterPrompts(ITEMS, '   ').length).toBe(3);
    });

    it('matches title or text without caring about case', () => {
      expect(filterPrompts(ITEMS, 'LINUX').map((i) => i.id)).toEqual(['a']);
      expect(filterPrompts(ITEMS, 'both sides').map((i) => i.id)).toEqual(['c']);
      expect(filterPrompts(ITEMS, 'ท้องถิ่น').map((i) => i.id)).toEqual(['b']);
    });

    it('needs every word to match', () => {
      expect(filterPrompts(ITEMS, 'terminal debater').length).toBe(0);
      expect(filterPrompts(ITEMS, 'act terminal').map((i) => i.id)).toEqual(['a']);
    });

    it('keeps only the bookmarked ones when asked', () => {
      expect(filterPrompts(ITEMS, '', true).map((i) => i.id)).toEqual(['a']);
      expect(filterPrompts(ITEMS, 'debater', true).length).toBe(0);
    });
  });

  describe('toggleSaved', () => {
    it('flips one bookmark and leaves the others alone', () => {
      const next = toggleSaved(ITEMS, 'b');
      expect(next.find((i) => i.id === 'b')?.saved).toBe(true);
      expect(next.find((i) => i.id === 'a')).toBe(ITEMS[0]);
      expect(toggleSaved(ITEMS, 'a').find((i) => i.id === 'a')?.saved).toBe(false);
      expect(toggleSaved(ITEMS, 'c').find((i) => i.id === 'c')?.saved).toBe(true);
    });

    it('does not change the list it was given', () => {
      toggleSaved(ITEMS, 'a');
      expect(ITEMS[0].saved).toBe(true);
    });
  });

  describe('bumpUses', () => {
    it('adds one use, starting from zero when unset', () => {
      expect(bumpUses(ITEMS, 'a').find((i) => i.id === 'a')?.uses).toBe(4);
      expect(bumpUses(ITEMS, 'c').find((i) => i.id === 'c')?.uses).toBe(1);
    });

    it('ignores an unknown id', () => {
      expect(bumpUses(ITEMS, 'zzz')).toEqual(ITEMS);
    });
  });

  describe('savedCount', () => {
    it('counts the bookmarked cards', () => {
      expect(savedCount(ITEMS)).toBe(1);
      expect(savedCount([])).toBe(0);
    });
  });

  describe('fillText', () => {
    it('replaces named placeholders and keeps unknown ones', () => {
      expect(fillText('ใช้แล้ว {count} ครั้ง', { count: 23 })).toBe('ใช้แล้ว 23 ครั้ง');
      expect(fillText('{a} and {b}', { a: 'x' })).toBe('x and {b}');
    });
  });
});
