import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { SessionService } from './session';

export const guestGuard: CanMatchFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);
  if (!session.signedIn()) {
    return true;
  }
  return router.createUrlTree(['/home']);
};
