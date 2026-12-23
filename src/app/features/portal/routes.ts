import { Routes } from '@angular/router';
import { roleGuard } from '../../core/role.guard';

/** Every signed-in role may open the employee desk, like home. */
export const PORTAL_ROUTES: Routes = [
  {
    path: '',
    canActivate: [roleGuard(['admin', 'lead', 'member'])],
    loadComponent: () => import('./portal').then((m) => m.PortalPage),
  },
];
