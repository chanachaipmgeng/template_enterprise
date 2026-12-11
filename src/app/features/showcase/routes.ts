import { Routes } from '@angular/router';
import { SF_PREVIEW_ENABLED } from '../../shared/sf/sf-preview';
import { catalogDemoResolver } from '../catalog/catalog-demo.resolver';
import { SHOWCASE_DEMOS } from './demos';

export const SHOWCASE_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: SF_PREVIEW_ENABLED, useValue: true }],
    children: [
      { path: '', pathMatch: 'full', redirectTo: SHOWCASE_DEMOS[0]!.id },
      {
        path: ':demo',
        resolve: { demo: catalogDemoResolver },
        loadComponent: () => import('./showcase').then((m) => m.ShowcasePage),
      },
    ],
  },
];
