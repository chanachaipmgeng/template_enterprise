import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { guestGuard } from './core/guest.guard';

export const routes: Routes = [
  {
    path: 'login',
    canMatch: [guestGuard],
    loadChildren: () => import('./features/auth/routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    canMatch: [authGuard],
    loadComponent: () => import('./layout/app-shell').then((m) => m.AppShell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      { path: 'home', loadChildren: () => import('./features/home/routes').then((m) => m.HOME_ROUTES) },
      { path: 'records', loadChildren: () => import('./features/records/routes').then((m) => m.RECORDS_ROUTES) },
      { path: 'showcase', loadChildren: () => import('./features/showcase/routes').then((m) => m.SHOWCASE_ROUTES) },
      { path: 'catalog', loadChildren: () => import('./features/catalog/routes').then((m) => m.CATALOG_ROUTES) },
      { path: 'settings', loadChildren: () => import('./features/settings/routes').then((m) => m.SETTINGS_ROUTES) },
      { path: 'forbidden', loadComponent: () => import('./features/errors/forbidden').then((m) => m.ForbiddenPage) },
      { path: '**', loadComponent: () => import('./features/errors/not-found').then((m) => m.NotFoundPage) },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
