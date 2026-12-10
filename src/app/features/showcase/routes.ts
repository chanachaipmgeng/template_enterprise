import { Routes } from '@angular/router';

export const SHOWCASE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./showcase').then((m) => m.ShowcasePage),
  },
];
