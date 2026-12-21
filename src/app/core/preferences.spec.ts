import { TestBed } from '@angular/core/testing';
import { PreferencesService } from './preferences';

describe('PreferencesService nav collapse', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('starts expanded and remembers the collapsed state', () => {
    const prefs = TestBed.inject(PreferencesService);
    expect(prefs.navCollapsed()).toBe(false);

    prefs.setNavCollapsed(true);

    expect(localStorage.getItem('es-nav-collapsed')).toBe('1');
    TestBed.resetTestingModule();
    expect(TestBed.inject(PreferencesService).navCollapsed()).toBe(true);
  });
});
