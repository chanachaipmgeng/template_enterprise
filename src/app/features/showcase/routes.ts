import { inject } from '@angular/core';
import { type CanActivateFn, Router, type Routes, RedirectCommand } from '@angular/router';
import { SHOW_CATALOG } from '../../core/catalog-flag';
import { catalogEntryById } from '../catalog/sf-catalog.registry';
import {
  firstShowcaseDemo,
  isComposedShowcaseDemo,
  isShowcaseGroup,
  resolveShowcaseDemo,
} from './demos';

/**
 * Composed showcase panels stay on /showcase/:demo.
 * Catalog component ids (and former catalog-mirrored showcase links) go to /catalog/:id.
 */
const showcaseDemoGuard: CanActivateFn = (route) => {
  const raw = route.paramMap.get('demo') ?? '';
  if (isComposedShowcaseDemo(raw)) return true;
  if (catalogEntryById(raw) && inject(SHOW_CATALOG)) {
    return new RedirectCommand(inject(Router).parseUrl(`/catalog/${raw}`));
  }
  // e.g. old /showcase/schedule stays; unknown ids fall back to the first recipe
  const fallback = resolveShowcaseDemo(raw);
  const group = route.queryParamMap.get('group');
  const query = isShowcaseGroup(group) ? `?group=${encodeURIComponent(group)}` : '';
  return new RedirectCommand(inject(Router).parseUrl(`/showcase/${fallback}${query}`));
};

export const SHOWCASE_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: ({ queryParams }) => {
      const raw = queryParams['group'];
      const group = typeof raw === 'string' ? raw : '';
      const first = firstShowcaseDemo(group);
      return isShowcaseGroup(group)
        ? `/showcase/${first.id}?group=${encodeURIComponent(group)}`
        : `/showcase/${first.id}`;
    },
  },
  {
    path: ':demo',
    canActivate: [showcaseDemoGuard],
    loadComponent: () => import('./showcase').then((m) => m.ShowcasePage),
  },
];
