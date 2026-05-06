import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const allowedRoles = route.data['roles'] as string[] | undefined;
  const currentRole = (auth.getRole() || '').toUpperCase();

  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }

  const normalizedAllowed = allowedRoles.map(role => role.toUpperCase());
  if (normalizedAllowed.includes(currentRole)) {
    return true;
  }

  return router.parseUrl('/dashboard');
};
