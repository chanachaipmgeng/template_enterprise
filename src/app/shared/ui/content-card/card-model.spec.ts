import { avatarStack, CARD_TONES, formatCardDate, formatCount, headingLevel, toneAt, toneVar } from './card-model';

describe('card-model', () => {
  it('cycles through the tones and handles odd indexes', () => {
    expect(toneAt(0)).toBe(CARD_TONES[0]);
    expect(toneAt(CARD_TONES.length)).toBe(CARD_TONES[0]);
    expect(toneAt(CARD_TONES.length + 2)).toBe(CARD_TONES[2]);
    expect(toneAt(-1)).toBe(CARD_TONES[CARD_TONES.length - 1]);
    expect(toneAt(Number.NaN)).toBe(CARD_TONES[0]);
  });

  it('splits an avatar stack into shown names and an overflow count', () => {
    expect(avatarStack(['a', 'b', 'c', 'd', 'e'], 3)).toEqual({ shown: ['a', 'b', 'c'], extra: 2 });
    expect(avatarStack(['a', 'b'], 3)).toEqual({ shown: ['a', 'b'], extra: 0 });
    expect(avatarStack(['a', 'b'], 0)).toEqual({ shown: [], extra: 2 });
    expect(avatarStack([], 3)).toEqual({ shown: [], extra: 0 });
  });

  it('clamps heading levels', () => {
    expect(headingLevel(3)).toBe(3);
    expect(headingLevel(0)).toBe(1);
    expect(headingLevel(9)).toBe(6);
    expect(headingLevel(2.7)).toBe(2);
    expect(headingLevel(Number.NaN)).toBe(3);
  });

  it('formats dates in UTC and returns empty text for bad input', () => {
    expect(formatCardDate('2026-04-17', 'en')).toBe('17 Apr 2026');
    expect(formatCardDate('2026-04-17', 'th')).toContain('2026');
    expect(formatCardDate('2026-04-09', 'en')).toBe('09 Apr 2026');
    expect(formatCardDate('not a date', 'en')).toBe('');
    expect(formatCardDate('', 'th')).toBe('');
    expect(formatCardDate(undefined, 'en')).toBe('');
  });

  it('maps a tone to a colour variable', () => {
    expect(toneVar('primary')).toBe('var(--primary-bright)');
    expect(toneVar('teal')).toBe('var(--teal)');
  });

  it('groups review counts', () => {
    expect(formatCount(1280)).toBe('1,280');
    expect(formatCount(12.9)).toBe('12');
    expect(formatCount(-4)).toBe('0');
  });
});
