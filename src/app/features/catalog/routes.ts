import { Routes } from '@angular/router';
import { SF_PREVIEW_ENABLED } from '../../shared/sf/sf-preview';
import { catalogDemoResolver } from './catalog-demo.resolver';

export const CATALOG_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: SF_PREVIEW_ENABLED, useValue: true }],
    loadComponent: () => import('./catalog-page').then((m) => m.CatalogPage),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./catalog-overview').then((m) => m.CatalogOverview),
      },
      {
        path: ':id',
        resolve: { demo: catalogDemoResolver },
        loadComponent: () => import('./catalog-demo-host').then((m) => m.CatalogDemoHost),
      },
    ],
  },
];
