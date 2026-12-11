import { type Type } from '@angular/core';
import { type ResolveFn } from '@angular/router';
import { catchError, from, map, of } from 'rxjs';
import { catalogEntryById } from './sf-catalog.registry';

export interface CatalogDemoResolved {
  component: Type<unknown> | null;
  error: string;
}

/**
 * Loads the demo component before activation so the catalog view transition
 * snapshots the incoming screen, not the loading line.
 */
export const catalogDemoResolver: ResolveFn<CatalogDemoResolved> = (route) => {
  const entry = catalogEntryById(route.paramMap.get('id') ?? route.paramMap.get('demo') ?? '');
  if (!entry) return { component: null, error: '' };
  return from(entry.demo()).pipe(
    map((component) => ({ component, error: '' })),
    catchError((error: unknown) =>
      of({
        component: null,
        error: error instanceof Error ? error.message : 'โหลดเดโมไม่สำเร็จ',
      }),
    ),
  );
};
