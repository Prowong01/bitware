import { Component } from '@angular/core';
import { PopupHeader } from '../../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../../shared/components/layout/popup-footer/popup-footer';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PaymentService } from '../../../../core/services/api/payment.service';
import { ErrorService } from '../../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import {
	CreatePaymentTermRequestModel,
	PaymentTermStageRequestModel,
} from '../../../../core/models/payment/payment-model';
import { FormInput } from '../../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { Button } from '../../../../shared/components/ui-elements/button/button';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-add-payment-term',
	imports: [PopupHeader, PopupFooter, FormInput, Button],
	templateUrl: './add-payment-term.html',
	styleUrl: './add-payment-term.scss',
})
export class AddPaymentTerm {
	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	isLoading = false;
	showFormError = false;

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private formBuilder: FormBuilder,
		private paymentService: PaymentService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.form = this.formBuilder.group({
			name: ['', [Validators.required]],
			stages: this.formBuilder.array([
				this.formBuilder.group({
					percentage: [0, [Validators.required, Validators.min(0.01), Validators.max(100)]],
					milestone: ['', [Validators.required]],
				}),
			]),
		});
	}

	// ==================== Action Handlers ====================
	onSubmit() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const stages: PaymentTermStageRequestModel[] = (
			this.form.get('stages') as FormArray
		).controls.map((stage: any, index: number) => {
			return {
				stageNumber: index + 1,
				percentage: Number(stage.get('percentage')?.value),
				milestone: stage.get('milestone')?.value,
			};
		});

		const model: CreatePaymentTermRequestModel = {
			name: this.form.get('name')?.value,
			stages: stages,
			isDefault: false,
		};

		this.paymentService
			.createPaymentTerm(model)
			.subscribe({
				next: (data) => {
					this.activeModal.close(true);
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isLoading = false;
			});
	}

	// ==================== UI Helpers ====================
	deleteStage(index: number) {
		if (index == 0) return;
		(this.form.get('stages') as FormArray).removeAt(index);
	}

	getFormArray() {
		return this.form.get('stages') as FormArray;
	}

	getFormControlFromStage(stage: any, controlName: string) {
		return this.getFormControlFromFormGroup(stage as FormGroup, controlName);
	}

	addStage() {
		(this.form.get('stages') as FormArray).push(
			this.formBuilder.group({
				percentage: [0, [Validators.required, Validators.min(0.01), Validators.max(100)]],
				milestone: ['', [Validators.required]],
			})
		);
	}
}
