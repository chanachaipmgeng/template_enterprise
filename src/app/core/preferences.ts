import { Injectable, signal } from '@angular/core';
import { Locale, applyLocale, localeSignal, setLocale } from './i18n';

export type Density = 'comfortable' | 'compact';
export type MotionPref = 'system' | 'reduce' | 'full';

const DENSITY_KEY = 'es-density';
const NOTICE_KEY = 'es-notices';
const MOTION_KEY = 'es-motion';
const NAV_COLLAPSED_KEY = 'es-nav-collapsed';

@Injectable({ providedIn: 'root' })
export class PreferencesService {
  readonly density = signal<Density>(readDensity());
  readonly noticesEnabled = signal(readNotices());
  readonly motion = signal<MotionPref>(readMotion());
  /** Desktop sidebar collapsed to the icon rail; remembered across visits. */
  readonly navCollapsed = signal(readNavCollapsed());
  readonly locale = localeSignal;

  constructor() {
    this.applyDensity(this.density());
    this.applyMotion(this.motion());
    applyLocale(this.locale());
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

  setMotion(motion: MotionPref): void {
    this.motion.set(motion);
    this.applyMotion(motion);
    try {
      localStorage.setItem(MOTION_KEY, motion);
    } catch {
      /* ignore */
    }
  }

  setNavCollapsed(collapsed: boolean): void {
    this.navCollapsed.set(collapsed);
    try {
      localStorage.setItem(NAV_COLLAPSED_KEY, collapsed ? '1' : '0');
    } catch {
      /* ignore */
    }
  }

  setLocale(locale: Locale): void {
    setLocale(locale);
  }

  private applyDensity(density: Density): void {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset['density'] = density;
  }

  private applyMotion(motion: MotionPref): void {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset['motion'] = motion;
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

function readNavCollapsed(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    return localStorage.getItem(NAV_COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
}

function readMotion(): MotionPref {
  if (typeof localStorage === 'undefined') return 'system';
  const value = localStorage.getItem(MOTION_KEY);
  return value === 'reduce' || value === 'full' ? value : 'system';
}
