import { Injectable, computed, signal } from '@angular/core';

export type AccessRole = 'admin' | 'lead' | 'member';

export interface SessionUser {
  id: string;
  name: string;
  role: AccessRole;
  email: string;
  token: string;
}

export const DEMO_ACCOUNTS: readonly { role: AccessRole; name: string; label: string; email: string }[] = [
  { role: 'admin', name: 'ผู้ดูแลระบบ', label: 'ผู้ดูแล', email: 'admin@demo.local' },
  { role: 'lead', name: 'หัวหน้าทีม', label: 'หัวหน้าทีม', email: 'lead@demo.local' },
  { role: 'member', name: 'สมาชิกทีม', label: 'สมาชิก', email: 'member@demo.local' },
];

const STORAGE_KEY = 'es-session';
const LOCK_KEY = 'es-locked';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly _user = signal<SessionUser | null>(readStored());
  readonly user = this._user.asReadonly();
  private readonly _locked = signal(readLocked());
  readonly signedIn = computed(() => this._user() !== null);
  /** True while a signed-in session is locked and needs the unlock page. */
  readonly locked = computed(() => this._locked() && this._user() !== null);
  readonly role = computed(() => this._user()?.role ?? null);
  readonly token = computed(() => this._user()?.token ?? null);

  signInDemo(role: AccessRole = 'admin'): void {
    const account = DEMO_ACCOUNTS.find((item) => item.role === role) ?? DEMO_ACCOUNTS[0]!;
    const user: SessionUser = {
      id: `demo-${account.role}`,
      name: account.name,
      role: account.role,
      email: account.email,
      token: `demo-token-${account.role}`,
    };
    this._user.set(user);
    this.setLocked(false);
    writeStored(user);
  }

  /** Changes the display name of the signed-in user and keeps it for the rest of the browser session. Blank names are ignored. */
  rename(name: string): void {
    const user = this._user();
    const next = name.trim();
    if (!user || !next || next === user.name) return;
    const updated: SessionUser = { ...user, name: next };
    this._user.set(updated);
    writeStored(updated);
  }

  signOut(): void {
    this._user.set(null);
    this.setLocked(false);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }

  /** Keeps the user but requires the unlock page before anything else opens. */
  lock(): void {
    if (this._user()) this.setLocked(true);
  }

  /** Unlocks when `email` matches the locked account. Returns whether it did. */
  unlock(email: string): boolean {
    const user = this._user();
    if (!user || email.trim().toLowerCase() !== user.email.toLowerCase()) return false;
    this.setLocked(false);
    return true;
  }

  private setLocked(locked: boolean): void {
    this._locked.set(locked);
    try {
      if (locked) sessionStorage.setItem(LOCK_KEY, '1');
      else sessionStorage.removeItem(LOCK_KEY);
    } catch {
      /* ignore */
    }
  }

  hasRole(roles: readonly AccessRole[] | undefined): boolean {
    if (!roles || roles.length === 0) return true;
    const role = this.role();
    return role != null && roles.includes(role);
  }
}

function readStored(): SessionUser | null {
  if (typeof sessionStorage === 'undefined') {
    return null;
  }
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionUser;
    if (!parsed?.id || !parsed.role) return null;
    if (!parsed.token) {
      parsed.token = `demo-token-${parsed.role}`;
    }
    if (!parsed.email) {
      parsed.email = DEMO_ACCOUNTS.find((item) => item.role === parsed.role)?.email ?? '';
    }
    return parsed;
  } catch {
    return null;
  }
}

function readLocked(): boolean {
  if (typeof sessionStorage === 'undefined') return false;
  try {
    return sessionStorage.getItem(LOCK_KEY) === '1';
  } catch {
    return false;
  }
}

function writeStored(user: SessionUser): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    /* ignore */
  }
}
