import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { StorageService } from '../services/storage.service';
import { MenuService } from '../services/menu.service';
import { isPlatformServer } from '@angular/common';
import { CommunicationService } from '../services/communication.service';
import { AuthService } from '../services/api/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
	const platform = inject(PLATFORM_ID);
	const authService = inject(AuthService);
	const router = inject(Router);
	const storageService = inject(StorageService);
	const menuService = inject(MenuService);
	const communicationService = inject(CommunicationService);

	if (isPlatformServer(platform)) {
		return true; // Allow navigation on the server side
	}

	if (authService.isAuthenticated()) {
		return true;
	} else {
		storageService.clear();
		communicationService.passCurrentUserProfile(null);
		menuService.currentMenu.next(null);
		router.navigate(['/login']);
		return false;
	}
};
