import { Component } from '@angular/core';
import { AuthHeader } from '../../../shared/components/layout/auth-header/auth-header';
import { Router } from '@angular/router';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormControl, Validators } from '@angular/forms';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-forgot-password',
	imports: [AuthHeader, FormInput, Button],
	templateUrl: './forgot-password.html',
	styleUrl: './forgot-password.scss',
})
export class ForgotPassword {
	// ==================== Form ====================
	emailFormControl: FormControl = new FormControl('', [Validators.required, Validators.email]);

	// ==================== UI State ====================
	showFormError: boolean = false;
	isLoading: boolean = false;

	// ==================== Reassigned Variables ====================
	FormInputType = FormInputType;

	constructor(private router: Router) {}

	// ==================== Action Handlers ====================
	navigateBack() {
		this.router.navigate(['/login']);
	}

	sendPasswordResetLink() {
		if (this.emailFormControl.invalid) {
			this.showFormError = true;
			return;
		}

		this.isLoading = true;

		// Simulate an API call
		setTimeout(() => {
			this.isLoading = false;
			alert('Password reset link sent to ' + this.emailFormControl.value);
			this.router.navigate(['/login']);
		}, 2000);
	}
}
