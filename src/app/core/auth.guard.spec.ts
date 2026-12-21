import { TestBed } from '@angular/core/testing';
import { convertToParamMap, provideRouter, Router, UrlSegment, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';
import { SessionService } from './session';

describe('authGuard', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    TestBed.inject(SessionService).signOut();
  });

  it('allows a signed-in session', () => {
    TestBed.inject(SessionService).signInDemo('admin');
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, [{ path: 'records' } as UrlSegment], { queryParamMap: convertToParamMap({}) } as never),
    );
    expect(result).toBe(true);
  });

  it('sends guests to login with the original path', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, [{ path: 'records' } as UrlSegment], { queryParamMap: convertToParamMap({}) } as never),
    );
    const router = TestBed.inject(Router);
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/login?returnUrl=%2Frecords');
  });

  it('sends a locked session to the unlock page with the original path', () => {
    const session = TestBed.inject(SessionService);
    session.signInDemo('admin');
    session.lock();
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, [{ path: 'records' } as UrlSegment], { queryParamMap: convertToParamMap({}) } as never),
    );
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/locked?returnUrl=%2Frecords');
  });
});
