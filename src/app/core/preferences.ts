import { Injectable, signal } from '@angular/core';

export type Density = 'comfortable' | 'compact';

const DENSITY_KEY = 'es-density';
const NOTICE_KEY = 'es-notices';

@Injectable({ providedIn: 'root' })
export class PreferencesService {
  readonly density = signal<Density>(readDensity());
  readonly noticesEnabled = signal(readNotices());

  constructor() {
    this.applyDensity(this.density());
  }

  setDensity(density: Density): void {
    this.density.set(density);
    this.applyDensity(density);
    try {
      localStorage.setItem(DENSITY_KEY, density);
    } catch {
      /* ignore */
    }
  }

  setNoticesEnabled(enabled: boolean): void {
    this.noticesEnabled.set(enabled);
    try {
      localStorage.setItem(NOTICE_KEY, enabled ? '1' : '0');
    } catch {
      /* ignore */
    }
  }

  private applyDensity(density: Density): void {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset['density'] = density;
  }
}

function readDensity(): Density {
  if (typeof localStorage === 'undefined') return 'comfortable';
  return localStorage.getItem(DENSITY_KEY) === 'compact' ? 'compact' : 'comfortable';
}

function readNotices(): boolean {
  if (typeof localStorage === 'undefined') return true;
  return localStorage.getItem(NOTICE_KEY) !== '0';
}
