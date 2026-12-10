import { effect, type Signal } from '@angular/core';

/** Read `options[key]` when the caller set it, including empty string and false. */
export function sfOption<T>(options: object, key: string, fallback: T): T {
  if (Object.prototype.hasOwnProperty.call(options, key)) {
    const value = (options as Record<string, unknown>)[key];
    if (value !== undefined) return value as T;
  }
  return fallback;
}

/**
 * Copy leftover `options` keys onto the Syncfusion instance after first-class
 * inputs have bound. Pass those input names in `skip`. The template applies
 * the same keys through `sfOption`, so `options` still wins there.
 */
export function bindSfOptions(
  control: Signal<object | undefined>,
  options: Signal<object>,
  skip: readonly string[] = [],
): void {
  const skipped = new Set(['motion', ...skip]);
  effect(() => {
    const target = control();
    if (!target) return;
    const patch = options() as Record<string, unknown>;
    const record = target as Record<string, unknown>;
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined || skipped.has(key)) continue;
      record[key] = value;
    }
  });
}
