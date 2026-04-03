import {
	HttpErrorResponse,
	HttpEvent,
	HttpHandlerFn,
	HttpInterceptorFn,
	HttpRequest,
} from '@angular/common/http';
import { Router } from '@angular/router';
import { StorageService } from '../../core/services/storage.service';
import { inject } from '@angular/core';
import { AccountService } from '../../core/services/api/account.service';
import { MenuService } from '../../core/services/menu.service';
import { BehaviorSubject, catchError, filter, Observable, switchMap, take, throwError } from 'rxjs';
import {
	ErrorCodeAccountNotVerified,
	ErrorResetPasswordTokenExpired,
	ErrorVerifyEmailTokenExpired,
} from '../../core/constants/general.constants';
import { CommunicationService } from '../../core/services/communication.service';
import { AuthService } from '../../core/services/api/auth.service';

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<any>(null);

export const httpResponseInterceptor: HttpInterceptorFn = (req, next) => {
	const router = inject(Router);
	const storageService = inject(StorageService);
	const accountService = inject(AccountService);
	const authService = inject(AuthService);
	const menuService = inject(MenuService);
	const communicationService = inject(CommunicationService);

	function addToken(request: HttpRequest<any>, token: string): HttpRequest<any> {
		return request.clone({
			setHeaders: {
				Authorization: `Bearer ${token}`,
			},
		});
	}

	function clearUser() {
		storageService.clear();
		communicationService.passCurrentUserProfile(null);
		accountService.isCollapsed.next(false);
		menuService.currentMenu.next([]);
		router.navigate(['/login']);
	}

	function handle401Error(
		request: HttpRequest<any>,
		next: HttpHandlerFn
	): Observable<HttpEvent<any>> {
		if (!isRefreshing) {
			isRefreshing = true;
			refreshTokenSubject.next(null);

			return authService.refreshToken().pipe(
				switchMap((token: any) => {
					isRefreshing = false;
					refreshTokenSubject.next(token.accessToken);
					return next(addToken(request, token.accessToken));
				}),
				catchError((err: any) => {
					clearUser();
					return throwError(() => new Error(err.error.error.messages[0].message));
				})
			);
		} else {
			return refreshTokenSubject.pipe(
				filter((token) => token != null),
				take(1),
				switchMap((token) => {
					return next(addToken(request, token));
				})
			);
		}
	}

	return next(req).pipe(
		catchError((err) => {
			if (err instanceof HttpErrorResponse) {
				if (
					err.status === 401 &&
					(!req.params || !req.params.get('refresh')) &&
					![
						ErrorVerifyEmailTokenExpired,
						ErrorCodeAccountNotVerified,
						ErrorResetPasswordTokenExpired,
					].includes(err.error?.error?.code)
				) {
					return handle401Error(req, next);
				}

				if (
					err.status === 403 ||
					(err.status === 404 && err.error && err.error.error.ErrorCode == 5)
				) {
					clearUser();
				}

				if (err.error) {
					return throwError(
						() =>
							new Error(
								err.error.error?.messages?.[0].message ||
									'Application Error. Please report to our engineer.'
							)
					);
				}

				return throwError(() => new Error('Application Error. Please report to our engineer.'));
			}

			return throwError(() => new Error('Application Error. Please report to our engineer.'));
		})
	);
};
