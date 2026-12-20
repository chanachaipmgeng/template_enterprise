import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AccessRole, SessionService } from './session';

export function roleGuard(roles: readonly AccessRole[]): CanActivateFn {
  return () => {
    const session = inject(SessionService);
    const router = inject(Router);
    if (session.hasRole(roles)) {
      return true;
    }
    return router.createUrlTree(['/forbidden']);
  };
}
