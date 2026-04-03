import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isPlatformServer } from '@angular/common';
import { AuthService } from '../services/api/auth.service';

export const loginGuard: CanActivateFn = (route, state) => {
	const platform = inject(PLATFORM_ID);
	const authService = inject(AuthService);
	const router = inject(Router);

	if (isPlatformServer(platform)) {
		return true; // Allow navigation on the server side
	}

	if (authService.isAuthenticated()) {
		router.navigate(['/leads-quotations']);
		return false;
	}

	return true;
};
