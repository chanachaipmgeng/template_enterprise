import { clampPage, jumpTarget, pageAfterSizeChange, pageCount, pageWindow } from './pagination-model';

describe('pageCount', () => {
  it('rounds up and never drops below one page', () => {
    expect(pageCount(830, 20)).toBe(42);
    expect(pageCount(831, 20)).toBe(42);
    expect(pageCount(0, 20)).toBe(1);
    expect(pageCount(10, 0)).toBe(1);
  });
});

describe('clampPage', () => {
  it('keeps the page inside the range', () => {
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(9, 5)).toBe(5);
    expect(clampPage(3.8, 5)).toBe(3);
    expect(clampPage(Number.NaN, 5)).toBe(1);
  });
});

describe('pageWindow', () => {
  it('lists every page when they fit', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(3, 8)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('shows a leading run and one ellipsis at the start', () => {
    expect(pageWindow(1, 70)).toEqual([1, 2, 3, 4, 5, 6, 'gapEnd', 70]);
    expect(pageWindow(5, 70)).toEqual([1, 2, 3, 4, 5, 6, 'gapEnd', 70]);
  });

  it('centers on the current page in the middle', () => {
    expect(pageWindow(6, 70)).toEqual([1, 'gapStart', 5, 6, 7, 'gapEnd', 70]);
    expect(pageWindow(35, 70)).toEqual([1, 'gapStart', 34, 35, 36, 'gapEnd', 70]);
  });

  it('shows a trailing run and one ellipsis at the end', () => {
    expect(pageWindow(70, 70)).toEqual([1, 'gapStart', 65, 66, 67, 68, 69, 70]);
    expect(pageWindow(66, 70)).toEqual([1, 'gapStart', 65, 66, 67, 68, 69, 70]);
  });

  it('never returns more entries than the window allows and always contains the current page', () => {
    for (let page = 1; page <= 70; page += 1) {
      const items = pageWindow(page, 70);
      expect(items.length).toBeLessThanOrEqual(8);
      expect(items).toContain(page);
    }
  });
});

describe('jumpTarget', () => {
  it('moves about a window toward the ellipsis side and stops at the ends', () => {
    expect(jumpTarget(10, 70, 'gapEnd')).toBe(16);
    expect(jumpTarget(10, 70, 'gapStart')).toBe(4);
    expect(jumpTarget(2, 70, 'gapStart')).toBe(1);
    expect(jumpTarget(68, 70, 'gapEnd')).toBe(70);
  });
});

describe('pageAfterSizeChange', () => {
  it('keeps the first visible item on screen', () => {
    // Page 3 at 20 per page starts at item 40; at 50 per page that is page 1, at 10 per page page 5.
    expect(pageAfterSizeChange(3, 20, 50, 830)).toBe(1);
    expect(pageAfterSizeChange(3, 20, 10, 830)).toBe(5);
  });

  it('clamps to the last page', () => {
    expect(pageAfterSizeChange(42, 20, 100, 830)).toBe(9);
  });
});
