import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { StorageService } from '../storage.service';
import { MenuService } from '../menu.service';
import { EncryptService } from '../encrypt.service';
import { CommunicationService } from '../communication.service';
import {
	CheckRegisterStatusResponseModel,
	LoginModel,
	LoginResponseModel,
	PreRegisterRequestModel,
	RegisterDeviceModel,
	TenantRegisterResponseModel,
} from '../../models/auth/auth-model';
import { map, Observable, tap, throwError } from 'rxjs';
import { StandardResponseModel } from '../../models/base.model';
import { ErrorUserProfileNotComplete } from '../../constants/general.constants';
import { AccountService } from './account.service';
import { PreSubscriptionStatus } from '../../models/subscription/enum';

@Injectable({
	providedIn: 'root',
})
export class AuthService {
	private route = environment.apiServer + '/auth';

	constructor(
		private http: HttpClient,
		private storageService: StorageService,
		private menuService: MenuService,
		private encryptService: EncryptService,
		private communicationService: CommunicationService,
		private accountService: AccountService
	) {}

	login(tenantId: string, model: LoginModel): Observable<LoginResponseModel> {
		const params = { noToken: 'noToken' };
		const body = JSON.stringify(model);
		const headers = new HttpHeaders({
			'Content-Type': 'application/json-patch+json',
			'X-Tenant-Id': tenantId,
		});

		return this.http
			.post<StandardResponseModel<LoginResponseModel>>(this.route + '/login', body, {
				headers: headers,
				params: params,
			})
			.pipe(
				map((response: any) => {
					this.storageService.setFromLogin(response.result);

					if (response.result.errorCode == ErrorUserProfileNotComplete) {
						return response.result;
					}

					this.accountService.getUserprofile(true).subscribe();

					return response.result;
				})
			);
	}

	logout() {
		return this.http.post(this.route + '/logout', null).pipe(
			tap(() => {
				this.storageService.clear();
				this.communicationService.passCurrentUserProfile(null);
				this.menuService.currentMenu.next(null);
			})
		);
	}

	refreshToken(): Observable<LoginResponseModel> {
		const token = this.storageService.refreshToken;

		if (!token) {
			return throwError(() => new Error('No refresh token found'));
		} else {
			let headers = new HttpHeaders({
				'Content-Type': 'application/json',
				Authorization: 'Bearer ' + token,
			});
			return this.http
				.post<StandardResponseModel<LoginResponseModel>>(this.route + '/refresh-token', null, {
					headers: headers,
					params: { noToken: '1', refresh: '1' },
				})
				.pipe(
					map((response: any) => {
						this.storageService.setFromLogin(response.result);
						return response.result;
					})
				);
		}
	}

	isAdmin(): Observable<boolean> {
		return this.http.get<StandardResponseModel<boolean>>(this.route + '/check-admin').pipe(
			map((response: StandardResponseModel<boolean>) => {
				return response.result;
			})
		);
	}

	isAuthenticated = () => !!this.storageService.accessToken;

	preRegister(model: PreRegisterRequestModel): Observable<TenantRegisterResponseModel> {
		return this.http
			.post<StandardResponseModel<TenantRegisterResponseModel>>(this.route + '/pre-register', model)
			.pipe(
				map((response: StandardResponseModel<TenantRegisterResponseModel>) => {
					this.storageService.setFromPreRegister(response.result);
					return response.result;
				})
			);
	}

	completeRegister(tenantId: string): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + '/complete-register', null, {
				params: {
					tenantId: tenantId,
					token: this.storageService.preSubscriptionVerificationToken || '',
				},
			})
			.pipe(
				map((response: StandardResponseModel<boolean>) => {
					return response.result;
				})
			);
	}

	checkRegisterStatus(
		tenantId: string,
		model: RegisterDeviceModel
	): Observable<PreSubscriptionStatus> {
		const params = {
			tenantId: tenantId,
			token: this.storageService.preSubscriptionVerificationToken || '',
		};
		const headers = new HttpHeaders({
			'Content-Type': 'application/json-patch+json',
			'X-Tenant-Id': tenantId,
		});

		return this.http
			.post<StandardResponseModel<CheckRegisterStatusResponseModel>>(
				this.route + '/check-register-status',
				model,
				{
					headers: headers,
					params: params,
				}
			)
			.pipe(
				map((response: StandardResponseModel<CheckRegisterStatusResponseModel>) => {
					const result = response.result;

					if (result.status === PreSubscriptionStatus.Completed) {
						this.storageService.setFromLogin(result.tenantLoginResponse);

						if (result.tenantLoginResponse.errorCode == ErrorUserProfileNotComplete) {
							return result.status;
						}

						this.accountService.getUserprofile(true).subscribe();
					}

					return result.status;
				})
			);
	}

	requestVerificationEmail(email: string): Observable<string> {
		return this.http
			.get<StandardResponseModel<string>>(this.route + '/request-verification-email', {
				params: { email: email },
			})
			.pipe(
				map((response: StandardResponseModel<string>) => {
					return response.result;
				})
			);
	}

	verifyEmail(email: string, code: string): Observable<boolean> {
		return this.http
			.get<StandardResponseModel<boolean>>(this.route + '/verify-verification-email', {
				params: { email: email, token: code },
			})
			.pipe(
				map((response: StandardResponseModel<boolean>) => {
					return response.result;
				})
			);
	}

	checkAccount(tenantId: string, email: string): Observable<boolean> {
		return this.http
			.get<StandardResponseModel<boolean>>(this.route + '/check-account', {
				params: { tenantId: tenantId, email: email },
			})
			.pipe(
				map((response: StandardResponseModel<boolean>) => {
					return response.result;
				})
			);
	}
}
