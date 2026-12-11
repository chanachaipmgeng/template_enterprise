import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, Router, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { httpPassInterceptor } from './core/http-pass.interceptor';
import { endCatalogRouteMotion } from './shared/motion/catalog-route-motion';
import { prefersReducedMotion } from './shared/motion/count-up';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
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
    provideHttpClient(withInterceptors([httpPassInterceptor])),
  ],
};
