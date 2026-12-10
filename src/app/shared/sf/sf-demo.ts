import { computed, inject, type Signal } from '@angular/core';
import { CatalogDemoContext } from '../../features/catalog/catalog-demo.context';

/** Catalog toggles when the demo is hosted on `/catalog`; local fallbacks otherwise. */
export function sfCatalogOptions<T extends object>(): Signal<T> {
  const ctx = inject(CatalogDemoContext, { optional: true });
  return computed(() => (ctx?.options() ?? {}) as T);
}

export function sfCatalogOn(id: string, fallback = false): () => boolean {
  const ctx = inject(CatalogDemoContext, { optional: true });
  return () => (ctx ? ctx.on(id) : fallback);
}

export function sfCatalogPick(id: string, fallback = ''): () => string {
  const ctx = inject(CatalogDemoContext, { optional: true });
  return () => {
    if (!ctx) return fallback;
    const value = ctx.pick(id);
    return value === '' ? fallback : String(value);
  };
}
