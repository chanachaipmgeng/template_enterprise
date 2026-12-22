import { hashString } from './hash';

describe('hashString', () => {
  it('is stable and spreads different input', () => {
    expect(hashString('abc')).toBe(hashString('abc'));
    expect(hashString('abc')).not.toBe(hashString('abd'));
  });

  it('returns an unsigned 32-bit number', () => {
    const value = hashString('enterprise-shell');
    expect(Number.isInteger(value)).toBe(true);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThan(2 ** 32);
  });

  it('matches the FNV-1a offset basis for an empty string', () => {
    expect(hashString('')).toBe(0x811c9dc5);
  });
});