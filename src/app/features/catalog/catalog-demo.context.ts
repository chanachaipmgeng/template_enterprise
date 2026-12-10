import { Injectable, computed, signal } from '@angular/core';
import { type CatalogToggle, type SfCatalogEntry } from './sf-catalog.registry';

/**
 * Toggle state for the open catalog demo.
 * Boolean and select toggles that declare `option` are merged into `options`
 * so a demo can bind that object to the wrapper's options input.
 * Toggles without `option` stay available through `on()` / `pick()` for
 * first-class inputs the current wrapper already exposes.
 */
@Injectable()
export class CatalogDemoContext {
  private readonly _entry = signal<SfCatalogEntry | null>(null);
  private readonly _values = signal<Readonly<Record<string, unknown>>>({});

  readonly entry = this._entry.asReadonly();
  readonly values = this._values.asReadonly();

  readonly options = computed(() => {
    const entry = this._entry();
    const values = this._values();
    const options: Record<string, unknown> = {};
    if (!entry) return options;
    for (const toggle of entry.toggles) {
      if (!toggle.option) continue;
      options[toggle.option] = optionValue(toggle, values[toggle.id]);
    }
    return options;
  });

  bind(entry: SfCatalogEntry): void {
    const initial: Record<string, unknown> = {};
    for (const toggle of entry.toggles) {
      initial[toggle.id] = toggle.kind === 'select' ? toggle.defaultValue : (toggle.defaultOn ?? false);
    }
    this._entry.set(entry);
    this._values.set(initial);
  }

  clear(): void {
    this._entry.set(null);
    this._values.set({});
  }

  on(id: string): boolean {
    return Boolean(this._values()[id]);
  }

  pick(id: string): string | number | boolean {
    const value = this._values()[id];
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      return value;
    }
    return '';
  }

  set(id: string, value: unknown): void {
    this._values.update((current) => ({ ...current, [id]: value }));
  }
}

function optionValue(toggle: CatalogToggle, current: unknown): unknown {
  if (toggle.kind === 'select') {
    return current ?? toggle.defaultValue;
  }
  const on = Boolean(current);
  return on ? (toggle.onValue ?? true) : (toggle.offValue ?? false);
}
