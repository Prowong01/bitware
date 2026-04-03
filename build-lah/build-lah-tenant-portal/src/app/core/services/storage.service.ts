import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { DeviceType } from '../models/auth/enum';
import { LoginResponseModel, TenantRegisterResponseModel } from '../models/auth/auth-model';

@Injectable({
	providedIn: 'root',
})
export class StorageService {
	constructor(private cookieService: CookieService) {}

	get userId(): string {
		return this.cookieService.get('uid') || '';
	}

	set userId(userId: string) {
		this.cookieService.set('uid', userId || '', 1, '/');
	}

	get deviceId(): string {
		return localStorage.getItem('deviceId') || '';
	}

	set deviceId(deviceId: string) {
		localStorage.setItem('deviceId', deviceId || '');
	}

	get registrationId(): string {
		return localStorage.getItem('registrationId') || '';
	}

	set registrationId(registrationId: string) {
		localStorage.setItem('registrationId', registrationId || '');
	}

	get accessToken(): string | null {
		return this.cookieService.get('at') || null;
	}

	set accessToken(token: string) {
		this.cookieService.set('at', token || '', 1, '/');
	}

	get refreshToken(): string | null {
		return this.cookieService.get('rt') || null;
	}

	set refreshToken(token: string) {
		this.cookieService.set('rt', token || '', 1, '/');
	}

	get email(): string | null {
		return this.cookieService.get('email') || null;
	}

	set email(email: string) {
		this.cookieService.set('email', email || '', 1, '/');
	}

	get menu(): string {
		return localStorage.getItem('menu') || '';
	}

	set menu(menu: string) {
		localStorage.setItem('menu', menu ? menu : '');
	}

	get preSubscriptionVerificationToken(): string | null {
		return this.cookieService.get('pst') || null;
	}

	set preSubscriptionVerificationToken(token: string) {
		this.cookieService.set('pst', token || '', 1, '/');
	}

	setFromLogin(data: LoginResponseModel) {
		this.userId = data.id;
		this.email = data.email;
		this.accessToken = data.accessToken;
		this.refreshToken = data.refreshToken;
	}

	setFromPreRegister(data: TenantRegisterResponseModel) {
		this.preSubscriptionVerificationToken = data.verificationToken;
	}

	clear() {
		this.cookieService.delete('uid', '/');
		this.cookieService.delete('at', '/');
		this.cookieService.delete('rt', '/');
		this.cookieService.delete('email', '/');
		this.menu = null;
	}

	getDeviceType(): DeviceType {
		let deviceType: DeviceType = DeviceType.Web;

		if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) deviceType = DeviceType.IOS;
		else if (/Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent))
			deviceType = DeviceType.Android;

		return deviceType;
	}
}
