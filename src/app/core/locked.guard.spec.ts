import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { lockedGuard } from './locked.guard';
import { SessionService } from './session';

describe('lockedGuard', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(SessionService).signOut();
  });

  const run = () => TestBed.runInInjectionContext(() => lockedGuard({} as never, [], {} as never));

  it('sends guests to login', () => {
    const result = run();
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('sends an unlocked session home', () => {
    TestBed.inject(SessionService).signInDemo('admin');
    const result = run();
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/home');
  });

  it('opens for a locked session', () => {
    const session = TestBed.inject(SessionService);
    session.signInDemo('admin');
    session.lock();
    expect(run()).toBe(true);
  });
});
