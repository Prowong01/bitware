import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
	FormBuilder,
	FormGroup,
	FormsModule,
	ReactiveFormsModule,
	Validators,
} from '@angular/forms';
import { SignUpStepOneModel } from '../../../../core/models/auth/auth-model';
import { FormInput } from '../../../../shared/components/forms/form-input/form-input';
import { Button } from '../../../../shared/components/ui-elements/button/button';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { FormValidators } from '../../../../core/validators/form.validator';
import { AuthService } from '../../../../core/services/api/auth.service';
import { ErrorService } from '../../../../core/services/error.service';
import { Router } from '@angular/router';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-sign-up-one',
	imports: [FormInput, Button, FormsModule, ReactiveFormsModule],
	templateUrl: './sign-up-one.html',
	styleUrl: './sign-up-one.scss',
})
export class SignUpOne {
	// ==================== Inputs ====================
	@Input() initialData: SignUpStepOneModel = {} as SignUpStepOneModel;

	// ==================== Outputs ====================
	@Output() nextStep = new EventEmitter<SignUpStepOneModel>();

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	showFormError: boolean = false;
	isLoading: boolean = false;

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private formBuilder: FormBuilder,
		private authService: AuthService,
		private errorService: ErrorService,
		private router: Router
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.form = this.formBuilder.group(
			{
				tenantId: [this.initialData.tenantId ?? '', Validators.required],
				email: [this.initialData.email ?? '', [Validators.required, Validators.email]],
				password: [this.initialData.password ?? '', [Validators.required, Validators.minLength(6)]],
				confirmPassword: ['', [Validators.required]],
			},
			{
				validators: [FormValidators.match('password', 'confirmPassword')],
			}
		);
	}

	// ==================== Action Handlers ====================
	onSubmit() {
		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		if (this.form.value.password !== this.form.value.confirmPassword) {
			this.showFormError = true;
			return;
		}

		this.checkAccount();
	}

	navigateToLogin() {
		this.router.navigate(['/login']);
	}

	// ==================== Private Helper Methods ====================
	private checkAccount() {
		this.isLoading = true;

		this.authService
			.checkAccount(this.form.get('tenantId')?.value, this.form.get('email')?.value)
			.subscribe({
				next: () => {
					this.nextStep.emit(this.form.value);
				},
				error: (error) => {
					this.showFormError = true;

					const errorMessage = this.errorService.extractErrorMessage(error);

					if (errorMessage.includes('Account')) {
						this.form.get('email')?.setErrors({ accountExists: true });
					}

					if (errorMessage.includes('Tenant')) {
						this.form.get('tenantId')?.setErrors({ tenantExists: true });
					}
				},
			})
			.add(() => {
				this.isLoading = false;
			});
	}
}
