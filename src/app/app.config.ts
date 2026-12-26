import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  ErrorHandler,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { AppearanceService } from './core/appearance';
import { SHOW_CATALOG } from './core/catalog-flag';
import { PreferencesService } from './core/preferences';
import { ThemeService } from './core/theme.service';
import { environment } from '../environments/environment';
import { provideRouter, Router, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { AppErrorHandler } from './core/app-error.handler';
import { httpInterceptor } from './core/http.interceptor';
import { endCatalogRouteMotion } from './shared/motion/catalog-route-motion';
import { prefersReducedMotion } from './shared/motion/count-up';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    { provide: ErrorHandler, useClass: AppErrorHandler },
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition }) => {
          const navigationId = inject(Router).getCurrentNavigation()?.id;
          const finish = () => {
            if (navigationId != null) endCatalogRouteMotion(navigationId);
          };
          if (prefersReducedMotion()) {
            transition.skipTransition();
            finish();
            return;
          }
          transition.finished.finally(finish);
        },
      }),
    ),
    provideHttpClient(withInterceptors([httpInterceptor])),
    { provide: SHOW_CATALOG, useValue: environment.showCatalog },
    provideAppInitializer(() => {
      inject(PreferencesService);
      inject(ThemeService);
      inject(AppearanceService);
    }),
  ],
};
