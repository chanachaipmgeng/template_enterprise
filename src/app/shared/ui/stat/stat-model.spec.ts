import { changeOf, changeTone, formatChange, goalPercent, trimNumber } from './stat-model';

describe('stat-model', () => {
  it('measures change against the previous figure', () => {
    expect(changeOf(115, 100)).toEqual({ percent: 15, direction: 'up' });
    expect(changeOf(90, 100)).toEqual({ percent: -10, direction: 'down' });
  });

  it('gives a flat change for a missing baseline', () => {
    expect(changeOf(50, 0).direction).toBe('flat');
    expect(changeOf(Number.NaN, 10).direction).toBe('flat');
  });

  it('keeps the detail text on the change', () => {
    expect(changeOf(110, 100, '10').detail).toBe('10');
  });

  it('resolves the tone and flips it for costs', () => {
    expect(changeTone('up')).toBe('good');
    expect(changeTone('down')).toBe('bad');
    expect(changeTone('up', true)).toBe('bad');
    expect(changeTone('down', true)).toBe('good');
    expect(changeTone('flat', true)).toBe('flat');
  });

  it('trims numbers to two decimals', () => {
    expect(trimNumber(15)).toBe('15');
    expect(trimNumber(12.5)).toBe('12.5');
    expect(trimNumber(1.2345)).toBe('1.23');
    expect(trimNumber(Number.NaN)).toBe('0');
  });

  it('formats a signed change with optional detail', () => {
    expect(formatChange({ percent: 15, direction: 'up' })).toBe('+15%');
    expect(formatChange({ percent: -2.5, direction: 'down' })).toBe('-2.5%');
    expect(formatChange({ percent: 0, direction: 'flat' })).toBe('0%');
    expect(formatChange({ percent: 1.23, direction: 'up', detail: '45.32' })).toBe('+1.23% (45.32)');
  });

  it('holds goal progress between 0 and 100', () => {
    expect(goalPercent(26008, 34678)).toBe(75);
    expect(goalPercent(50, 40)).toBe(100);
    expect(goalPercent(-5, 40)).toBe(0);
    expect(goalPercent(10, 0)).toBe(0);
  });
});
