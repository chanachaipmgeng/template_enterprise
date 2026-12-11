import { inject } from '@angular/core';
import { type CanActivateFn, Router, type Routes, RedirectCommand } from '@angular/router';
import { catalogEntryById } from '../catalog/sf-catalog.registry';
import { isComposedShowcaseDemo, SHOWCASE_DEMOS, resolveShowcaseDemo } from './demos';

/**
 * Composed showcase panels stay on /showcase/:demo.
 * Catalog component ids (and former catalog-mirrored showcase links) go to /catalog/:id.
 */
const showcaseDemoGuard: CanActivateFn = (route) => {
  const raw = route.paramMap.get('demo') ?? '';
  if (isComposedShowcaseDemo(raw)) return true;
  if (catalogEntryById(raw)) {
    return new RedirectCommand(inject(Router).parseUrl(`/catalog/${raw}`));
  }
  // e.g. old /showcase/schedule stays; unknown ids fall back to the first composed screen
  const fallback = resolveShowcaseDemo(raw);
  return new RedirectCommand(inject(Router).parseUrl(`/showcase/${fallback}`));
};

export const SHOWCASE_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: SHOWCASE_DEMOS[0]!.id },
  {
    path: ':demo',
    canActivate: [showcaseDemoGuard],
    loadComponent: () => import('./showcase').then((m) => m.ShowcasePage),
  },
];
