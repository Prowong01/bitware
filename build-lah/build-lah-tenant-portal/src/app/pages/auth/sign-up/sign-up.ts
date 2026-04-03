import { Component, signal, WritableSignal } from '@angular/core';
import {
	PreRegisterRequestModel,
	SignUpStepFiveModel,
	SignUpStepOneModel,
	SignUpStepThreeModel,
} from '../../../core/models/auth/auth-model';
import { AuthHeader } from '../../../shared/components/layout/auth-header/auth-header';
import { SignUpOne } from './sign-up-one/sign-up-one';
import { SignUpTwo } from './sign-up-two/sign-up-two';
import { SignUpThree } from './sign-up-three/sign-up-three';
import { SignUpFour } from './sign-up-four/sign-up-four';
import { SignUpFive } from './sign-up-five/sign-up-five';
import { AuthService } from '../../../core/services/api/auth.service';
import { ErrorService } from '../../../core/services/error.service';
import { ProductResponseModel } from '../../../core/models/product/product-model';
import { Router } from '@angular/router';

@Component({
	selector: 'app-sign-up',
	imports: [AuthHeader, SignUpOne, SignUpTwo, SignUpThree, SignUpFour, SignUpFive],
	templateUrl: './sign-up.html',
	styleUrl: './sign-up.scss',
})
export class SignUp {
	// ==================== Route & State ====================
	currentStep: WritableSignal<number> = signal(1);
	stepOneData: SignUpStepOneModel = {} as SignUpStepOneModel;
	isEmailVerified: boolean = false;
	stepThreeData: SignUpStepThreeModel = {} as SignUpStepThreeModel;
	stepFourData: ProductResponseModel = {} as ProductResponseModel;
	stepFiveData: SignUpStepFiveModel = {} as SignUpStepFiveModel;

	// ==================== UI State ====================
	isPaymentLoading: boolean = false;
	isPhoneVerified: boolean = false;

	constructor(
		private authService: AuthService,
		private errorService: ErrorService,
		private router: Router
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {}

	// ==================== Action Handlers ====================
	navigateBack() {
		if (this.currentStep() <= 1) {
			return;
		}

		this.currentStep.update((step) => step - 1);

		if (this.currentStep() === 2 && this.isEmailVerified) {
			this.currentStep.update((step) => step - 1);
		}
	}

	stepOneCompleted(data: SignUpStepOneModel) {
		this.stepOneData = data;
		if (this.isEmailVerified) {
			this.currentStep.update((step) => step + 2);
			return;
		}

		this.currentStep.update((step) => step + 1);
	}

	stepTwoCompleted(code: string) {
		this.authService.verifyEmail(this.stepOneData.email, code).subscribe({
			next: () => {
				this.isEmailVerified = true;
				this.currentStep.update((step) => step + 1);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	stepThreeCompleted(data: SignUpStepThreeModel) {
		this.stepThreeData = data;
		this.currentStep.update((step) => step + 1);
	}

	stepFourCompleted(product: ProductResponseModel) {
		this.stepFourData = product;
		this.currentStep.update((step) => step + 1);
	}

	stepFiveCompleted(data: SignUpStepFiveModel) {
		this.stepFiveData = data;
		this.isPaymentLoading = true;

		const payload: PreRegisterRequestModel = {
			tenantId: this.stepOneData.tenantId,
			email: this.stepOneData.email,
			password: this.stepOneData.password,
			phoneNumber: this.stepThreeData.contactNumber,
			adminName: this.stepThreeData.fullName,
			identityNo: this.stepThreeData.identityNo,
			companyName: this.stepThreeData.companyName,
			productCurrencyId: this.stepFourData.id,
		};

		this.isPaymentLoading = false;

		this.authService.preRegister(payload).subscribe({
			next: () => {
				// TODO: integrate payment gateway here
				this.router.navigate(['/complete-registration'], {
					queryParams: {
						tenantId: this.stepOneData.tenantId,
					},
				});
			},
			error: (error) => {
				this.isPaymentLoading = false;
				this.errorService.showError(error);
			},
		});
	}
}
