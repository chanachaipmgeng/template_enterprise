import { effect, type Signal } from '@angular/core';

/** Options win when they set the same property as a first-class input. */
export function sfOption<T extends object, K extends keyof T, F>(
  options: Partial<T> | null | undefined,
  key: K,
  fallback: F,
): F | Exclude<NonNullable<T[K]>, undefined> {
  if (options && options[key] !== undefined) {
    return options[key] as Exclude<NonNullable<T[K]>, undefined>;
  }
  return fallback;
}

interface SfPropertyHost {
  setProperties?: (props: object, muteOnChange?: boolean) => void;
  dataBind?: () => void;
  isDestroyed?: boolean;
  element?: HTMLElement;
}

/**
 * Applies Syncfusion properties that the template does not bind.
 * Template bindings stay the source for `bound` keys so options can win there via `sfOption`.
 */
export function bindUnboundSfOptions<T extends object>(
  component: Signal<SfPropertyHost | undefined>,
  options: Signal<Partial<T>>,
  bound: readonly string[],
): void {
  const skip = new Set(bound);
  let applied = new Map<string, unknown>();
  effect(() => {
    const host = component();
    const bag = options();
    if (!host?.setProperties || host.isDestroyed || !host.element) return;
    const next = new Map<string, unknown>();
    for (const key of Object.keys(bag)) {
      if (skip.has(key)) continue;
      const value = (bag as Record<string, unknown>)[key];
      if (value !== undefined) next.set(key, value);
    }
    if (sameMap(applied, next)) return;
    const props: Record<string, unknown> = {};
    for (const [key, value] of next) props[key] = value;
    host.setProperties(props, true);
    if (host.element.isConnected) host.dataBind?.();
    applied = next;
  });
}

function sameMap(left: Map<string, unknown>, right: Map<string, unknown>): boolean {
  if (left.size !== right.size) return false;
  for (const [key, value] of right) {
    if (!Object.is(left.get(key), value)) return false;
  }
  return true;
}
