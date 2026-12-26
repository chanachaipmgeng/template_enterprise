import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { catalogEnabledGuard } from './core/catalog-flag';
import { guestGuard } from './core/guest.guard';
import { lockedGuard } from './core/locked.guard';

export const routes: Routes = [
  {
    path: 'login',
    canMatch: [guestGuard],
    loadChildren: () => import('./features/auth/routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: 'signed-out',
    canMatch: [guestGuard],
    loadComponent: () => import('./features/auth/signed-out').then((m) => m.SignedOutPage),
  },
  {
    path: 'locked',
    canMatch: [lockedGuard],
    loadComponent: () => import('./features/auth/locked').then((m) => m.LockedPage),
  },
  {
    path: '',
    canMatch: [authGuard],
    loadComponent: () => import('./layout/app-shell').then((m) => m.AppShell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      { path: 'home', loadChildren: () => import('./features/home/routes').then((m) => m.HOME_ROUTES) },
      { path: 'portal', loadChildren: () => import('./features/portal/routes').then((m) => m.PORTAL_ROUTES) },
      { path: 'dashboard', loadChildren: () => import('./features/dashboard/routes').then((m) => m.DASHBOARD_ROUTES) },
      { path: 'records', loadChildren: () => import('./features/records/routes').then((m) => m.RECORDS_ROUTES) },
      { path: 'showcase', loadChildren: () => import('./features/showcase/routes').then((m) => m.SHOWCASE_ROUTES) },
      {
        path: 'catalog',
        canMatch: [catalogEnabledGuard],
        loadChildren: () => import('./features/catalog/routes').then((m) => m.CATALOG_ROUTES),
      },
      { path: 'settings', loadChildren: () => import('./features/settings/routes').then((m) => m.SETTINGS_ROUTES) },
      { path: 'coming-soon', loadComponent: () => import('./features/coming-soon/coming-soon').then((m) => m.ComingSoonPage) },
      { path: 'forbidden', loadComponent: () => import('./features/errors/forbidden').then((m) => m.ForbiddenPage) },
      { path: '**', loadComponent: () => import('./features/errors/not-found').then((m) => m.NotFoundPage) },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
