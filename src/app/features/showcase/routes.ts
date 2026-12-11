import { Routes } from '@angular/router';
import { SHOWCASE_DEMOS } from './demos';

export const SHOWCASE_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: SHOWCASE_DEMOS[0].id },
  {
    path: ':demo',
    loadComponent: () => import('./showcase').then((m) => m.ShowcasePage),
  },
];
