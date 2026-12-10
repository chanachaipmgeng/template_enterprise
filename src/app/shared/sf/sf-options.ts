import { EffectRef, effect, type Signal } from '@angular/core';

/**
 * Read `options[key]` when the caller set it, including empty string, false, and null.
 * A missing key or an explicit `undefined` keeps `fallback`.
 * Shared by the AI wrappers (`object` + string key) and the navigation wrappers.
 */
export function sfOption<T>(
  options: object | null | undefined,
  key: string,
  fallback: T,
): T {
  if (options != null && Object.prototype.hasOwnProperty.call(options, key)) {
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

const BLOCKED = new Set(['dataBind', 'destroy', 'appendTo', 'element', 'motion', 'legend', 'accumulation']);

/**
 * Copies option keys that the template does not already bind.
 * Template bindings stay in charge of `bound` keys. Other keys reach the
 * Syncfusion instance so a caller can set any property without forking the wrapper.
 */
export function applyUnboundSfOptions(
  target: Signal<object | undefined>,
  options: Signal<object | null | undefined>,
  bound: readonly string[],
): EffectRef {
  const skip = new Set<string>([...BLOCKED, ...bound]);
  return effect(() => {
    const component = target();
    const extra = options();
    if (!component || !extra) return;
    const record = extra as Record<string, unknown>;
    const host = component as Record<string, unknown>;
    let dirty = false;
    for (const key of Object.keys(record)) {
      if (skip.has(key)) continue;
      const value = record[key];
      if (value === undefined) continue;
      if (!(key in component)) continue;
      host[key] = value;
      dirty = true;
    }
    if (!dirty) return;
    const bind = host['dataBind'];
    if (typeof bind === 'function') {
      bind.call(component);
    }
  });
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
