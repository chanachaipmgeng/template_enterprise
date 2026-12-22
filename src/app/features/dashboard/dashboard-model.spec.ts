import { BUDGET_SEED, DEFAULT_CATEGORIES } from './dashboard.data';
import { budgetStats, cardItems, monthlyRows, spentOf, summaryRows } from './dashboard-model';

const CATS = BUDGET_SEED.categories;

describe('dashboard-model', () => {
  it('adds up what a category has spent', () => {
    const people = CATS.find((c) => c.id === 'people')!;
    expect(spentOf(people)).toBe(390000);
    expect(spentOf({ monthly: [1, Number.NaN, -4, 2] })).toBe(3);
  });

  it('counts only the selected categories in the stats', () => {
    const stats = budgetStats(CATS, new Set(['people', 'travel']));
    expect(stats.count).toBe(2);
    expect(stats.planned).toBe(560000);
    expect(stats.spent).toBe(390000 + 43000);
    expect(stats.remaining).toBe(560000 - 433000);
    expect(stats.usedPercent + stats.remainingPercent).toBe(100);
    expect(stats.shareOfAll).toBe(47);
    expect(stats.lastMonth).toBe(68000 + 5000);
    expect(stats.prevMonth).toBe(66000 + 7000);
  });

  it('gives zeros, never NaN, when nothing is selected', () => {
    const stats = budgetStats(CATS, new Set());
    expect(Object.values(stats).every((value) => value === 0)).toBe(true);
  });

  it('never lets the remainder go below zero or the percent above 100', () => {
    const over = [{ ...CATS[0]!, planned: 100, monthly: [250] }];
    const stats = budgetStats(over, new Set([over[0]!.id]));
    expect(stats.remaining).toBe(0);
    expect(stats.usedPercent).toBe(100);
    expect(stats.remainingPercent).toBe(0);
  });

  it('turns categories into cards priced by their plan', () => {
    const cards = cardItems(CATS, (key) => `t:${key}`);
    expect(cards.length).toBe(6);
    expect(cards[0]).toMatchObject({ id: 'people', label: 't:budCatPeople', description: 't:budCatPeopleHint', amount: 480000 });
  });

  it('keeps unselected categories out of the chart rows', () => {
    const rows = monthlyRows(CATS, new Set(['people', 'training']), ['a', 'b', 'c', 'd', 'e', 'f']);
    expect(rows.length).toBe(6);
    expect(Object.keys(rows[0]!).sort()).toEqual(['people', 'training', 'x']);
    expect(rows[0]!['people']).toBe(62);
    expect(rows[2]!['training']).toBe(0);
    expect(monthlyRows(CATS, new Set(), ['a'])).toEqual([{ x: 'a' }]);
  });

  it('writes one summary row per selected category', () => {
    const rows = summaryRows(CATS, new Set(['equipment']), (c) => c.id);
    expect(rows).toEqual([{ category: 'equipment', planned: 180000, spent: 101000, remaining: 79000 }]);
  });

  it('only defaults to categories that exist', () => {
    const ids = new Set(CATS.map((c) => c.id as string));
    expect(DEFAULT_CATEGORIES.every((id) => ids.has(id))).toBe(true);
  });
});
