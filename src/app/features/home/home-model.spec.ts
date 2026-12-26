import { homeChange, homeCountText } from './home-model';

describe('home model', () => {
  it('formats counts as plain strings', () => {
    expect(homeCountText(18)).toBe('18');
    expect(homeCountText(0)).toBe('0');
  });

  it('builds a change from the signed weekly delta', () => {
    expect(homeChange(18, 3).direction).toBe('up');
    expect(homeChange(6, -1).direction).toBe('down');
    expect(homeChange(9, 0)).toEqual({ percent: 0, direction: 'flat' });
  });
});
