import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isPlatformServer } from '@angular/common';
import { map } from 'rxjs';
import { AuthService } from '../services/api/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
	const platform = inject(PLATFORM_ID);
	const authService = inject(AuthService);
	const router = inject(Router);

	if (isPlatformServer(platform)) {
		return true; // Allow navigation on the server side
	}

	return authService.isAdmin().pipe(
		map((isAdmin) => {
			if (!isAdmin) {
				router.navigate(['/leads-quotations']);
				return false;
			}
			return true;
		})
	);
};
