import { Injectable, computed, signal } from '@angular/core';

export type AppTheme = 'dark' | 'light';

const SF_THEME_VERSION = '2.3.0';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly _theme = signal<AppTheme>('dark');
  readonly theme = this._theme.asReadonly();
  readonly isDark = computed(() => this._theme() === 'dark');
  readonly sfTheme = computed(() => (this._theme() === 'dark' ? 'Tailwind3Dark' : 'Tailwind3'));

  constructor() {
    this.initTheme();
  }

  private initTheme(): void {
    if (typeof window === 'undefined') {
      return;
    }
    const urlParams = new URLSearchParams(window.location.search);
    const qTheme = urlParams.get('theme') as AppTheme | null;
    const saved =
      qTheme === 'light' || qTheme === 'dark'
        ? qTheme
        : (localStorage.getItem('md-theme') as AppTheme | null);
    if (saved === 'light' || saved === 'dark') {
      this.applyTheme(saved);
    } else {
      this.applyTheme('dark');
    }
  }

  toggleTheme(): void {
    this.applyTheme(this._theme() === 'dark' ? 'light' : 'dark');
  }

  applyTheme(mode: AppTheme): void {
    this._theme.set(mode);
    if (typeof window === 'undefined') {
      return;
    }
    try {
      localStorage.setItem('md-theme', mode);
    } catch {
      /* storage may be blocked */
    }

    const body = document.body;
    const root = document.documentElement;
    const linkEl = document.getElementById('sf-theme-link') as HTMLLinkElement | null;
    const targetHref =
      mode === 'dark'
        ? `assets/themes/tailwind3-dark.css?v=${SF_THEME_VERSION}`
        : `assets/themes/tailwind3.css?v=${SF_THEME_VERSION}`;

    root.classList.add('theme-switching');

    if (mode === 'dark') {
      body.classList.add('e-dark-mode');
      body.classList.remove('e-light-mode');
      root.classList.add('e-dark-mode');
      root.classList.remove('e-light-mode');
    } else {
      body.classList.remove('e-dark-mode');
      body.classList.add('e-light-mode');
      root.classList.remove('e-dark-mode');
      root.classList.add('e-light-mode');
    }

    const finishSwitch = () => {
      void root.offsetHeight;
      requestAnimationFrame(() => root.classList.remove('theme-switching'));
    };

    if (linkEl && !linkEl.getAttribute('href')?.endsWith(targetHref)) {
      linkEl.addEventListener('load', finishSwitch, { once: true });
      linkEl.href = targetHref;
      setTimeout(finishSwitch, 120);
    } else {
      finishSwitch();
    }
  }
}
