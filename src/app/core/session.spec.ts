import { TestBed } from '@angular/core/testing';
import { SessionService } from './session';

describe('SessionService', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    TestBed.inject(SessionService).signOut();
  });

  it('signs in with the selected demo role', () => {
    const session = TestBed.inject(SessionService);
    session.signInDemo('member');
    expect(session.signedIn()).toBe(true);
    expect(session.role()).toBe('member');
    expect(session.user()?.name).toBe('สมาชิกทีม');
    expect(session.token()).toContain('member');
  });

  it('clears the session on sign out', () => {
    const session = TestBed.inject(SessionService);
    session.signInDemo('admin');
    session.signOut();
    expect(session.signedIn()).toBe(false);
    expect(session.role()).toBeNull();
  });
});
