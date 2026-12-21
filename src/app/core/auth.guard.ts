import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { safeReturnUrl } from './return-url';
import { SessionService } from './session';

export const authGuard: CanMatchFn = (_route, segments, snapshot) => {
  const session = inject(SessionService);
  const router = inject(Router);
  if (session.signedIn() && !session.locked()) {
    return true;
  }
  const path = `/${segments.map((segment) => segment.path).join('/')}`;
  const query = snapshot.queryParamMap.keys
    .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(snapshot.queryParamMap.get(key) ?? '')}`)
    .join('&');
  const returnUrl = safeReturnUrl(query ? `${path}?${query}` : path);
  return router.createUrlTree([session.locked() ? '/locked' : '/login'], { queryParams: { returnUrl } });
};
