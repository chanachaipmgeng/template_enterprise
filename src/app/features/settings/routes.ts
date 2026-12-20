import { Routes } from '@angular/router';
import { roleGuard } from '../../core/role.guard';

export const SETTINGS_ROUTES: Routes = [
  {
    path: '',
    canActivate: [roleGuard(['admin', 'lead'])],
    loadComponent: () => import('./settings').then((m) => m.SettingsPage),
  },
];
