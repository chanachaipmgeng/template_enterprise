import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { AccessRole, SessionService } from '../../core/session';
import { PORTAL_ROUTES } from './routes';

describe('PORTAL_ROUTES', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  function canActivate(): unknown {
    const guard = PORTAL_ROUTES[0]!.canActivate![0] as () => unknown;
    return TestBed.runInInjectionContext(() => guard());
  }

  it('lets admin, lead and member in, like home', () => {
    for (const role of ['admin', 'lead', 'member'] as AccessRole[]) {
      TestBed.inject(SessionService).signInDemo(role);
      expect(canActivate()).toBe(true);
    }
  });

  it('sends a signed-out visitor to forbidden', () => {
    TestBed.inject(SessionService).signOut();
    const result = canActivate();
    expect(result instanceof UrlTree).toBe(true);
    expect(result).toEqual(TestBed.inject(Router).createUrlTree(['/forbidden']));
  });

  it('loads the page lazily', () => {
    expect(typeof PORTAL_ROUTES[0]!.loadComponent).toBe('function');
  });
});
