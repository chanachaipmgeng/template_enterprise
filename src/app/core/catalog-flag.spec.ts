import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { catalogEnabledGuard, SHOW_CATALOG } from './catalog-flag';

describe('SHOW_CATALOG', () => {
  it('follows environment.showCatalog by default', () => {
    TestBed.configureTestingModule({});
    expect(TestBed.inject(SHOW_CATALOG)).toBe(environment.showCatalog);
  });

  it('catalogEnabledGuard follows the injected flag', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: SHOW_CATALOG, useValue: true }] });
    expect(TestBed.runInInjectionContext(() => catalogEnabledGuard({} as never, [], {} as never))).toBe(true);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: SHOW_CATALOG, useValue: false }] });
    expect(TestBed.runInInjectionContext(() => catalogEnabledGuard({} as never, [], {} as never))).toBe(false);
  });
});
