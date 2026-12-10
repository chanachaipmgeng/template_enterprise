import { Routes } from '@angular/router';

export const CATALOG_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./catalog-page').then((m) => m.CatalogPage),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./catalog-overview').then((m) => m.CatalogOverview),
      },
      {
        path: ':id',
        loadComponent: () => import('./catalog-demo-host').then((m) => m.CatalogDemoHost),
      },
    ],
  },
];
