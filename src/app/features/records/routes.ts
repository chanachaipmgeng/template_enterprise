import { Routes } from '@angular/router';

export const RECORDS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./records').then((m) => m.RecordsPage),
  },
];
