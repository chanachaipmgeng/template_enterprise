import { averageOf, breakdownOf, clampRating, formatScore, scoreTone, starFills, totalOf } from './rating-model';

describe('clampRating', () => {
  it('keeps the value in range and on the step', () => {
    expect(clampRating(7, 5)).toBe(5);
    expect(clampRating(-2, 5)).toBe(0);
    expect(clampRating(3.4, 5, 1)).toBe(3);
    expect(clampRating(3.3, 5, 0.5)).toBe(3.5);
    expect(clampRating(Number.NaN, 5)).toBe(0);
  });
});

describe('starFills', () => {
  it('fills whole and partial stars', () => {
    expect(starFills(4.5, 5)).toEqual([1, 1, 1, 1, 0.5]);
    expect(starFills(0, 3)).toEqual([0, 0, 0]);
    expect(starFills(9, 3)).toEqual([1, 1, 1]);
    expect(starFills(2.25, 3)).toEqual([1, 1, 0.25]);
  });
});

describe('formatScore', () => {
  it('uses one decimal by default', () => {
    expect(formatScore(4)).toBe('4.0');
    expect(formatScore(4.123, 2)).toBe('4.12');
    expect(formatScore(Number.NaN)).toBe('0.0');
  });
});

describe('averageOf and totalOf', () => {
  const counts = [96, 18, 11, 4, 6];

  it('weights each star level by its count', () => {
    expect(totalOf(counts)).toBe(135);
    expect(averageOf(counts)).toBeCloseTo((96 * 5 + 18 * 4 + 11 * 3 + 4 * 2 + 6 * 1) / 135, 5);
  });

  it('returns 0 for no ratings', () => {
    expect(averageOf([0, 0, 0, 0, 0])).toBe(0);
    expect(averageOf([])).toBe(0);
  });
});

describe('breakdownOf', () => {
  it('lists five stars first and scales bars to the largest count', () => {
    const rows = breakdownOf([96, 18, 11, 4, 6]);
    expect(rows.map((row) => row.stars)).toEqual([5, 4, 3, 2, 1]);
    expect(rows[0]!.ratio).toBe(1);
    expect(rows[1]!.ratio).toBeCloseTo(18 / 96, 5);
    expect(rows[4]!.count).toBe(6);
  });

  it('gives empty bars when there are no ratings', () => {
    expect(breakdownOf([0, 0, 0, 0, 0]).every((row) => row.ratio === 0)).toBe(true);
  });
});

describe('scoreTone', () => {
  it('runs from red to green', () => {
    expect([1, 2, 3, 4, 5].map((value) => scoreTone(value, 5))).toEqual(['bad', 'coral', 'amber', 'good', 'good']);
    expect(scoreTone(0, 0)).toBe('bad');
  });
});
