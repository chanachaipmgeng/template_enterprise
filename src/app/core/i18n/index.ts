import { signal } from '@angular/core';
import { en } from './en';
import { th } from './th';

export type Locale = 'th' | 'en';

const LOCALE_KEY = 'es-locale';

export const messages = th;
export type MessageKey = keyof typeof th;

const dictionaries = { th, en } as const;

export const localeSignal = signal<Locale>(readLocale());

export function t(key: MessageKey): string {
  return dictionaries[localeSignal()][key];
}

export function setLocale(locale: Locale): void {
  localeSignal.set(locale);
  applyLocale(locale);
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    /* ignore */
  }
}

export function applyLocale(locale: Locale = localeSignal()): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
}

function readLocale(): Locale {
  if (typeof localStorage === 'undefined') return 'th';
  return localStorage.getItem(LOCALE_KEY) === 'en' ? 'en' : 'th';
}

applyLocale();
