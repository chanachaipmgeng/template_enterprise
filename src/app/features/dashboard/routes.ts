import { Routes } from '@angular/router';
import { roleGuard } from '../../core/role.guard';

/** Every role may open the dashboard (like home). The guard states that on purpose, so narrowing it later is one edit. */
export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    canActivate: [roleGuard(['admin', 'lead', 'member'])],
    loadComponent: () => import('./dashboard').then((m) => m.DashboardPage),
  },
];
