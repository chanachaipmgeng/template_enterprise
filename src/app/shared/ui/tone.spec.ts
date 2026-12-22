import { TONES, toneVar } from './tone';

describe('tone', () => {
  it('maps primary to the bright primary token', () => {
    expect(toneVar('primary')).toBe('var(--primary-bright)');
  });

  it('maps every other tone to its own token', () => {
    for (const tone of TONES.filter((name) => name !== 'primary')) {
      expect(toneVar(tone)).toBe(`var(--${tone})`);
    }
  });
});
