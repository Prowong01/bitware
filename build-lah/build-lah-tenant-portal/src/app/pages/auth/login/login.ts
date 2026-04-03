import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormGroup, Validators, ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { StorageService } from '../../../core/services/storage.service';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { AuthService } from '../../../core/services/api/auth.service';
import { RegisterDeviceModel } from '../../../core/models/auth/auth-model';
import { DeviceType } from '../../../core/models/auth/enum';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { AuthHeader } from '../../../shared/components/layout/auth-header/auth-header';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { ErrorService } from '../../../core/services/error.service';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-login',
	imports: [ReactiveFormsModule, RouterModule, Button, FormInput, AuthHeader],
	templateUrl: './login.html',
	styleUrls: ['./login.scss', '../../../layouts/auth-layout/auth-layout.scss'],
})
export class Login {
	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	showPassword: boolean = false;
	showFormError: boolean = false;
	isLoading: boolean = false;

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private router: Router,
		private authService: AuthService,
		private storageService: StorageService,
		private formBuilder: FormBuilder,
		private errorService: ErrorService
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.form = this.formBuilder.group({
			tenantId: ['', Validators.required],
			email: ['', [Validators.required, Validators.email]],
			password: ['', [Validators.required, Validators.minLength(6)]],
		});
	}

	// ==================== Action Handlers ====================
	login() {
		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const device: RegisterDeviceModel = {
			deviceNo: this.storageService.deviceId,
			deviceType: DeviceType.Web,
			registrationId: '',
			guiVersion: '1.0.0',
		};

		const params = {
			email: this.form.get('email')?.value,
			password: this.form.get('password')?.value,
			device: device,
		};

		const tenantId = this.form.get('tenantId')?.value;

		this.authService
			.login(tenantId, params)
			.subscribe({
				next: () => {
					this.router.navigate(['/dashboard']);
				},
				error: (error) => {
					if (this.errorService.extractErrorMessage(error) === 'Registration in progress.') {
						this.router.navigate(['/account-setup'], {
							queryParams: { tenantId: tenantId },
						});
						return;
					}
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isLoading = false;
			});
	}

	setShowPassword(setting: boolean) {
		this.showPassword = setting;
	}

	navigateToRegister() {
		this.router.navigate(['/sign-up']);
	}
}
