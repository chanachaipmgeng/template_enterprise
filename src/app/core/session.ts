import { Injectable, computed, signal } from '@angular/core';

export type AccessRole = 'admin' | 'lead' | 'member';

export interface SessionUser {
  id: string;
  name: string;
  role: AccessRole;
}

const STORAGE_KEY = 'es-session';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly _user = signal<SessionUser | null>(readStored());
  readonly user = this._user.asReadonly();
  readonly signedIn = computed(() => this._user() !== null);
  readonly role = computed(() => this._user()?.role ?? null);

  signInDemo(): void {
    const user: SessionUser = { id: 'demo', name: 'ผู้ใช้เดโม', role: 'admin' };
    this._user.set(user);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      /* ignore */
    }
  }

  signOut(): void {
    this._user.set(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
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
    return parsed;
  } catch {
    return null;
  }
}
