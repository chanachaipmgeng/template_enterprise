import { InjectionToken, inject } from '@angular/core';
import { CanMatchFn } from '@angular/router';
import { environment } from '../../environments/environment';

/**
 * Whether the component catalogue is part of this build.
 * The template defaults to on; set `environment.showCatalog` to false to hide it.
 */
export const SHOW_CATALOG = new InjectionToken<boolean>('SHOW_CATALOG', {
  providedIn: 'root',
  factory: () => environment.showCatalog,
});

export function catalogShown(): boolean {
  return inject(SHOW_CATALOG);
}

/** Skip `/catalog` when the flag is off, so the shell's `**` route shows not-found. */
export const catalogEnabledGuard: CanMatchFn = () => catalogShown();
