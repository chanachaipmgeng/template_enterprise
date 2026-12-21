import { TestBed } from '@angular/core/testing';
import { APPEARANCE_DEFAULTS, AppearanceService } from './appearance';

describe('AppearanceService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-shell-layout');
    TestBed.configureTestingModule({});
  });

  it('applies saved layout, mode, and region tones', () => {
    localStorage.setItem('es-layout', 'top');
    localStorage.setItem('es-shell-mode', 'classic');
    localStorage.setItem('es-nav-tone', 'wine');
    localStorage.setItem('es-paper-tone', 'warm');
    localStorage.setItem('es-header-tone', 'accent');

    const appearance = TestBed.inject(AppearanceService);

    expect(appearance.layout()).toBe('top');
    expect(appearance.mode()).toBe('classic');
    expect(document.documentElement.dataset['shellLayout']).toBe('top');
    expect(document.documentElement.dataset['shellMode']).toBe('classic');
    expect(document.documentElement.dataset['navTone']).toBe('wine');
    expect(document.documentElement.dataset['paperTone']).toBe('warm');
    expect(document.documentElement.dataset['headerTone']).toBe('accent');
  });

  it('falls back when stored values are unknown', () => {
    localStorage.setItem('es-layout', 'diagonal');
    const appearance = TestBed.inject(AppearanceService);
    expect(appearance.layout()).toBe('floating');
    expect(appearance.mode()).toBe('modern');
    expect(appearance.headerTone()).toBe('glass');
  });

  it('restores the defaults on reset', () => {
    localStorage.setItem('es-layout', 'top');
    localStorage.setItem('es-header-tone', 'ink');
    const appearance = TestBed.inject(AppearanceService);

    appearance.reset();

    expect(appearance.layout()).toBe(APPEARANCE_DEFAULTS.layout);
    expect(appearance.headerTone()).toBe('glass');
    expect(document.documentElement.dataset['shellLayout']).toBe('floating');
    expect(document.documentElement.dataset['headerTone']).toBe('glass');
  });
});
