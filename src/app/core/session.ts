import { Injectable, computed, signal } from '@angular/core';

export type AccessRole = 'admin' | 'lead' | 'member';

export interface SessionUser {
  id: string;
  name: string;
  role: AccessRole;
  token: string;
}

export const DEMO_ACCOUNTS: readonly { role: AccessRole; name: string; label: string }[] = [
  { role: 'admin', name: 'ผู้ดูแลระบบ', label: 'ผู้ดูแล' },
  { role: 'lead', name: 'หัวหน้าทีม', label: 'หัวหน้าทีม' },
  { role: 'member', name: 'สมาชิกทีม', label: 'สมาชิก' },
];

const STORAGE_KEY = 'es-session';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly _user = signal<SessionUser | null>(readStored());
  readonly user = this._user.asReadonly();
  readonly signedIn = computed(() => this._user() !== null);
  readonly role = computed(() => this._user()?.role ?? null);
  readonly token = computed(() => this._user()?.token ?? null);

  signInDemo(role: AccessRole = 'admin'): void {
    const account = DEMO_ACCOUNTS.find((item) => item.role === role) ?? DEMO_ACCOUNTS[0]!;
    const user: SessionUser = {
      id: `demo-${account.role}`,
      name: account.name,
      role: account.role,
      token: `demo-token-${account.role}`,
    };
    this._user.set(user);
    writeStored(user);
  }

  signOut(): void {
    this._user.set(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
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
    return parsed;
  } catch {
    return null;
  }
}

function writeStored(user: SessionUser): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    /* ignore */
  }
}
