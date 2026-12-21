import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { SessionService } from './session';

/** The unlock page opens only for a signed-in session that is locked. */
export const lockedGuard: CanMatchFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);
  if (!session.signedIn()) return router.createUrlTree(['/login']);
  return session.locked() ? true : router.createUrlTree(['/home']);
};
