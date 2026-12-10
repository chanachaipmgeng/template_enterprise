import { effect, type Signal } from '@angular/core';

/** Syncfusion component that can take a property bag after it is created. */
export interface SfOptionHost {
  setProperties(props: object, muteOnChange?: boolean): void;
}

/** `options` wins when the key is present and not `undefined`. */
export function sfPick<T>(source: object, key: string, fallback: T): T {
  if (!Object.prototype.hasOwnProperty.call(source, key)) return fallback;
  const value = (source as Record<string, unknown>)[key];
  return (value === undefined ? fallback : value) as T;
}

export function sfHas(source: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(source, key) && (source as Record<string, unknown>)[key] !== undefined;
}

/** Property bag for Syncfusion keys that are not already bound in the template. Functions are skipped so Angular event emitters stay intact. */
export function sfRest<T extends object>(options: Partial<T>, bound: readonly string[]): Partial<T> {
  const skip = new Set<string>(bound);
  const rest: Partial<T> = {};
  const record = options as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (skip.has(key)) continue;
    const value = record[key];
    if (value === undefined || typeof value === 'function') continue;
    (rest as Record<string, unknown>)[key] = value;
  }
  return rest;
}

/** Call from a constructor. Applies leftover `options` keys onto the Syncfusion component. */
export function watchSfOptions<T extends object>(
  host: Signal<SfOptionHost | undefined>,
  options: Signal<Partial<T>>,
  bound: readonly string[],
): void {
  effect(() => {
    const component = host();
    if (!component) return;
    const rest = sfRest(options(), bound);
    if (Object.keys(rest).length === 0) return;
    component.setProperties(rest, true);
  });
}
