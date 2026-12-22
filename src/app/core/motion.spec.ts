import { vi } from 'vitest';
import { isMotionReduced } from './motion';

describe('isMotionReduced', () => {
  afterEach(() => {
    delete document.documentElement.dataset['motion'];
    vi.unstubAllGlobals();
  });

  it('is reduced when the appearance setting says reduce, whatever the system says', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    document.documentElement.dataset['motion'] = 'reduce';
    expect(isMotionReduced()).toBe(true);
  });

  it('is not reduced when the appearance setting says full, whatever the system says', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    document.documentElement.dataset['motion'] = 'full';
    expect(isMotionReduced()).toBe(false);
  });

  it('follows the system preference on auto', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(isMotionReduced()).toBe(true);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    expect(isMotionReduced()).toBe(false);
  });
});