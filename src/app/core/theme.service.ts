import { Injectable, computed, signal } from '@angular/core';

export type AppTheme = 'dark' | 'light';

/** Accent templates — CSS lives in `src/styles/tokens/_semantic.scss`. */
export type ShellTemplate = 'royal' | 'ocean' | 'forest' | 'sunset' | 'slate' | 'berry';

export const SHELL_TEMPLATES: readonly { id: ShellTemplate; label: string }[] = [
  { id: 'royal', label: 'รอยัล' },
  { id: 'ocean', label: 'โอเชียน' },
  { id: 'forest', label: 'ฟอเรสต์' },
  { id: 'sunset', label: 'ซันเซ็ต' },
  { id: 'slate', label: 'สเลต' },
  { id: 'berry', label: 'เบอร์รี' },
] as const;

export function isShellTemplate(value: string | null | undefined): value is ShellTemplate {
  return SHELL_TEMPLATES.some((item) => item.id === value);
}

const SF_THEME_VERSION = '2.4.0';
const TEMPLATE_KEY = 'md-shell-template';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly _theme = signal<AppTheme>('dark');
  private readonly _template = signal<ShellTemplate>('royal');
  readonly theme = this._theme.asReadonly();
  readonly template = this._template.asReadonly();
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
    const qTemplate = urlParams.get('template');
    const saved =
      qTheme === 'light' || qTheme === 'dark'
        ? qTheme
        : (localStorage.getItem('md-theme') as AppTheme | null);
    if (saved === 'light' || saved === 'dark') {
      this.applyTheme(saved);
    } else {
      this.applyTheme('dark');
    }

    const savedTemplate = isShellTemplate(qTemplate)
      ? qTemplate
      : localStorage.getItem(TEMPLATE_KEY);
    if (isShellTemplate(savedTemplate)) {
      this.applyTemplate(savedTemplate);
    } else {
      this.applyTemplate('royal');
    }
  }

  toggleTheme(): void {
    this.applyTheme(this._theme() === 'dark' ? 'light' : 'dark');
  }

  cycleTemplate(): void {
    const list = SHELL_TEMPLATES;
    const idx = list.findIndex((t) => t.id === this._template());
    const next = list[(idx + 1) % list.length]?.id ?? 'royal';
    this.applyTemplate(next);
  }

  applyTemplate(id: ShellTemplate): void {
    this._template.set(id);
    if (typeof window === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(TEMPLATE_KEY, id);
    } catch {
      /* storage may be blocked */
    }
    document.documentElement.dataset['shellTemplate'] = id;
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
    }
    setTimeout(finishSwitch, 120);
  }
}
