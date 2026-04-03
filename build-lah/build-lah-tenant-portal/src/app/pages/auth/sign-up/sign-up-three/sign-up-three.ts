import { Component, EventEmitter, Input, Output, signal, WritableSignal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormValidators } from '../../../../core/validators/form.validator';
import { ICPattern, PhonePattern } from '../../../../core/constants/general.constants';
import { SignUpStepThreeModel } from '../../../../core/models/auth/auth-model';
import { FormInput } from '../../../../shared/components/forms/form-input/form-input';
import { Button } from '../../../../shared/components/ui-elements/button/button';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { secondsToMinutes } from 'date-fns';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-sign-up-three',
	imports: [ReactiveFormsModule, FormInput, Button],
	templateUrl: './sign-up-three.html',
	styleUrl: './sign-up-three.scss',
})
export class SignUpThree {
	// ==================== Inputs ====================
	@Input() initialData: SignUpStepThreeModel = {} as SignUpStepThreeModel;
	@Input() isPhoneVerified: boolean = false;

	// ==================== Outputs ====================
	@Output() nextStep = new EventEmitter<SignUpStepThreeModel>();

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	isOtpLoading: boolean = false;
	showFormError: boolean = false;
	isLoading: boolean = false;
	isOtpSent: WritableSignal<boolean> = signal(false);
	totalSeconds: number = 15 * 60; // 15 minutes
	timeRemaining: WritableSignal<number> = signal(0);
	timestamp: string = new Date().toISOString();
	otpButtonLabel: string = 'Request OTP';
	countdownIntervalId: any = null;

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(private formBuilder: FormBuilder) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.form = this.formBuilder.group(
			{
				company: [this.initialData.companyName ?? '', [Validators.required]],
				name: [this.initialData.fullName ?? '', [Validators.required]],
				ic: [this.initialData.identityNo ?? '', [Validators.required]],
				phone: [this.initialData.contactNumber ?? '', [Validators.required]],
				otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
			},
			{
				validators: [
					FormValidators.format('ic', ICPattern),
					FormValidators.format('phone', PhonePattern),
				],
			}
		);

		this.form.get('phone').valueChanges.subscribe((value) => {
			if (value !== this.initialData.contactNumber) {
				this.isPhoneVerified = false;
				this.form.get('otp')?.enable();
			} else {
				this.isPhoneVerified = true;
				this.clearCountdown();
				this.form.get('otp')?.setValue('');
				this.form.get('otp')?.disable();
			}
		});

		if (this.isPhoneVerified) {
			this.form.get('otp')?.disable();
		}
	}

	// ==================== Action Handlers ====================
	onSubmit() {
		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.nextStep.emit({
			companyName: this.form.get('company')?.value,
			fullName: this.form.get('name')?.value,
			identityNo: this.form.get('ic')?.value,
			contactNumber: this.form.get('phone')?.value,
			otpCode: this.form.get('otp')?.value,
		} as SignUpStepThreeModel);
	}

	requestOtp() {
		if (this.isOtpSent()) {
			return;
		}

		if (this.form.get('phone')?.invalid) {
			this.form.get('phone')?.markAsTouched();
			this.showFormError = true;
			return;
		}

		this.requestMobileOtp();
	}

	// ==================== UI Helpers ====================
	convertToCountdown(seconds: number): string {
		const minutes = secondsToMinutes(seconds);
		const remainingSeconds = seconds % 60;
		return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
	}

	// ==================== Private Helper Methods ====================
	private requestMobileOtp() {
		// TODO: integrate with backend to send OTP to mobile
		this.setupCountdown();
	}

	private setupCountdown() {
		this.isOtpLoading = true;

		this.countdownIntervalId = setInterval(() => {
			// Mock countdown for demo purpose
			this.totalSeconds--;
			this.timeRemaining.set(this.totalSeconds);

			if (!this.isOtpSent()) {
				this.isOtpSent.set(true);
			}
			this.isOtpLoading = false;

			if (this.timeRemaining() <= 0) {
				clearInterval(this.countdownIntervalId);
				this.totalSeconds = 15 * 60;
				this.isOtpSent.set(false);
				this.otpButtonLabel = 'Resend OTP';
			}
		}, 1000);
	}

	private clearCountdown() {
		if (this.countdownIntervalId) {
			clearInterval(this.countdownIntervalId);
			this.totalSeconds = 15 * 60;
			this.isOtpSent.set(false);
			this.otpButtonLabel = 'Request OTP';
		}
	}
}
