import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { roleGuard } from './role.guard';
import { SessionService } from './session';

describe('roleGuard', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
  });

  it('allows admin into settings', () => {
    TestBed.inject(SessionService).signInDemo('admin');
    const result = TestBed.runInInjectionContext(() => roleGuard(['admin', 'lead'])({} as never, {} as never));
    expect(result).toBe(true);
  });

  it('sends members to forbidden', () => {
    TestBed.inject(SessionService).signInDemo('member');
    const result = TestBed.runInInjectionContext(() => roleGuard(['admin', 'lead'])({} as never, {} as never));
    const router = TestBed.inject(Router);
    expect(result).toEqual(router.createUrlTree(['/forbidden']));
    expect(result instanceof UrlTree).toBe(true);
  });
});
