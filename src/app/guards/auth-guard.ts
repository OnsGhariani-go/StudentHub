import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserService } from '../services/user';

export const authGuard: CanActivateFn = async () => {
  const userService = inject(UserService);
  const router = inject(Router);

  const user = userService.currentUser() ?? (await userService.restoreSession());
  return user ? true : router.createUrlTree(['/login']);
};