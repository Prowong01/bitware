import { Component, EventEmitter, Input, Output, signal, WritableSignal } from '@angular/core';
import { ErrorService } from '../../../../core/services/error.service';
import { AuthService } from '../../../../core/services/api/auth.service';
import { secondsToMinutes, set } from 'date-fns';
import { FormInput } from '../../../../shared/components/forms/form-input/form-input';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from '../../../../shared/components/ui-elements/button/button';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-sign-up-two',
	imports: [FormInput, Button, ReactiveFormsModule],
	templateUrl: './sign-up-two.html',
	styleUrl: './sign-up-two.scss',
})
export class SignUpTwo {
	// ==================== Inputs ====================
	@Input() email: string = '';

	// ==================== Outputs ====================
	@Output() nextStep = new EventEmitter<string>();

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	isLoading: boolean = false;
	showFormError: boolean = false;
	isInitialLoading: WritableSignal<boolean> = signal(true);

	// ==================== Data & State / Data Maps ====================
	timestamp: string = new Date().toISOString();
	totalSeconds: number = 15 * 60; // 15 minutes
	timeRemaining: WritableSignal<number> = signal(0);

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private authService: AuthService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		if (!this.email) {
			window.location.reload();
		}

		this.sendVerificationEmail();

		this.form = this.formBuilder.group({
			code: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
		});
	}

	// ==================== Action Handlers ====================
	onSubmit() {
		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		this.nextStep.emit(this.form.get('code')?.value);
	}

	sendVerificationEmail() {
		this.authService.requestVerificationEmail(this.email).subscribe({
			next: (data) => {
				this.timestamp = data;
				this.setupCountdown();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== UI Helpers ====================
	convertToCountdown(seconds: number): string {
		const minutes = secondsToMinutes(seconds);
		const remainingSeconds = seconds % 60;
		return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
	}

	// ==================== Private Helper Methods ====================
	private setupCountdown() {
		const intervalId = setInterval(() => {
			let timeDifference = Math.floor(
				(new Date().getTime() - new Date(this.timestamp).getTime()) / 1000
			);

			this.timeRemaining.set(this.totalSeconds - timeDifference);

			this.isInitialLoading.set(false);

			if (this.timeRemaining() <= 0) {
				clearInterval(intervalId);
			}
		}, 1000);
	}
}
