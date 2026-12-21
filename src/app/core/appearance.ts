import { Injectable, signal } from '@angular/core';

export type ShellLayout = 'sidebar' | 'rail' | 'top' | 'inset' | 'floating' | 'nested';
export type ShellMode = 'modern' | 'classic' | 'regular';
export type NavTone = 'auto' | 'ink' | 'paper' | 'accent' | 'slate' | 'ocean' | 'forest' | 'wine';
export type PaperTone = 'auto' | 'mist' | 'slate' | 'warm' | 'cool' | 'ink';
export type HeaderTone = 'auto' | 'glass' | 'solid' | 'accent' | 'ink' | 'paper';

export const SHELL_LAYOUTS: readonly ShellLayout[] = ['sidebar', 'rail', 'top', 'inset', 'floating', 'nested'];
export const SHELL_MODES: readonly ShellMode[] = ['modern', 'classic', 'regular'];
export const NAV_TONES: readonly NavTone[] = ['auto', 'ink', 'paper', 'accent', 'slate', 'ocean', 'forest', 'wine'];
export const PAPER_TONES: readonly PaperTone[] = ['auto', 'mist', 'slate', 'warm', 'cool', 'ink'];
export const HEADER_TONES: readonly HeaderTone[] = ['auto', 'glass', 'solid', 'accent', 'ink', 'paper'];

/** What a fresh install gets, and what Restore defaults sets. A floating glass sidebar and header let the aurora background show. */
export const APPEARANCE_DEFAULTS: {
  layout: ShellLayout;
  mode: ShellMode;
  navTone: NavTone;
  paperTone: PaperTone;
  headerTone: HeaderTone;
} = {
  layout: 'floating',
  mode: 'modern',
  navTone: 'auto',
  paperTone: 'auto',
  headerTone: 'glass',
};

const LAYOUT_KEY = 'es-layout';
const MODE_KEY = 'es-shell-mode';
const NAV_KEY = 'es-nav-tone';
const PAPER_KEY = 'es-paper-tone';
const HEADER_KEY = 'es-header-tone';

@Injectable({ providedIn: 'root' })
export class AppearanceService {
  readonly layout = signal<ShellLayout>(readChoice(LAYOUT_KEY, SHELL_LAYOUTS, APPEARANCE_DEFAULTS.layout));
  readonly mode = signal<ShellMode>(readChoice(MODE_KEY, SHELL_MODES, APPEARANCE_DEFAULTS.mode));
  readonly navTone = signal<NavTone>(readChoice(NAV_KEY, NAV_TONES, APPEARANCE_DEFAULTS.navTone));
  readonly paperTone = signal<PaperTone>(readChoice(PAPER_KEY, PAPER_TONES, APPEARANCE_DEFAULTS.paperTone));
  readonly headerTone = signal<HeaderTone>(readChoice(HEADER_KEY, HEADER_TONES, APPEARANCE_DEFAULTS.headerTone));

  /** The appearance inspector: docked beside the page on desktop so a screen can be styled while it is on view. */
  readonly inspectorOpen = signal(false);

  constructor() {
    this.applyAll();
  }

  toggleInspector(open = !this.inspectorOpen()): void {
    this.inspectorOpen.set(open);
  }

  setLayout(layout: ShellLayout): void {
    this.layout.set(layout);
    write(LAYOUT_KEY, layout);
    this.applyAll();
  }

  setMode(mode: ShellMode): void {
    this.mode.set(mode);
    write(MODE_KEY, mode);
    this.applyAll();
  }

  setNavTone(tone: NavTone): void {
    this.navTone.set(tone);
    write(NAV_KEY, tone);
    this.applyAll();
  }

  setPaperTone(tone: PaperTone): void {
    this.paperTone.set(tone);
    write(PAPER_KEY, tone);
    this.applyAll();
  }

  setHeaderTone(tone: HeaderTone): void {
    this.headerTone.set(tone);
    write(HEADER_KEY, tone);
    this.applyAll();
  }

  reset(): void {
    this.setLayout(APPEARANCE_DEFAULTS.layout);
    this.setMode(APPEARANCE_DEFAULTS.mode);
    this.setNavTone(APPEARANCE_DEFAULTS.navTone);
    this.setPaperTone(APPEARANCE_DEFAULTS.paperTone);
    this.setHeaderTone(APPEARANCE_DEFAULTS.headerTone);
  }

  private applyAll(): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dataset['shellLayout'] = this.layout();
    root.dataset['shellMode'] = this.mode();
    root.dataset['navTone'] = this.navTone();
    root.dataset['paperTone'] = this.paperTone();
    root.dataset['headerTone'] = this.headerTone();
  }
}

function readChoice<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  const value = localStorage.getItem(key);
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage may be blocked */
  }
}
