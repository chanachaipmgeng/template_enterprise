import { EffectRef, Signal, effect } from '@angular/core';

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
