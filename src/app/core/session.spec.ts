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

  it('renames the signed-in user and keeps the name in storage', () => {
    const session = TestBed.inject(SessionService);
    session.signInDemo('lead');
    session.rename('  สมหญิง ใจงาม ');
    expect(session.user()?.name).toBe('สมหญิง ใจงาม');
    expect(JSON.parse(sessionStorage.getItem('es-session') ?? '{}').name).toBe('สมหญิง ใจงาม');
    session.rename('   ');
    expect(session.user()?.name).toBe('สมหญิง ใจงาม');
  });

  it('keeps the demo email on the signed-in user', () => {
    const session = TestBed.inject(SessionService);
    session.signInDemo('lead');
    expect(session.user()?.email).toBe('lead@demo.local');
  });

  it('locks and unlocks only with the matching email', () => {
    const session = TestBed.inject(SessionService);
    session.signInDemo('admin');
    session.lock();
    expect(session.locked()).toBe(true);
    expect(session.unlock('other@demo.local')).toBe(false);
    expect(session.locked()).toBe(true);
    expect(session.unlock('  ADMIN@demo.local ')).toBe(true);
    expect(session.locked()).toBe(false);
    expect(session.signedIn()).toBe(true);
  });

  it('keeps the lock after a reload and clears it on sign out', () => {
    TestBed.inject(SessionService).signInDemo('member');
    TestBed.inject(SessionService).lock();
    expect(sessionStorage.getItem('es-locked')).not.toBeNull();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const reloaded = TestBed.inject(SessionService);
    expect(reloaded.signedIn()).toBe(true);
    expect(reloaded.locked()).toBe(true);

    reloaded.signOut();
    expect(reloaded.locked()).toBe(false);
    expect(sessionStorage.getItem('es-locked')).toBeNull();
  });

  it('does not report a lock without a session', () => {
    const session = TestBed.inject(SessionService);
    session.lock();
    expect(session.locked()).toBe(false);
  });
});
