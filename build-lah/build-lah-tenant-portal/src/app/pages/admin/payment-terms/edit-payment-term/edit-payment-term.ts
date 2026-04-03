import { ChangeDetectorRef, Component, Input, WritableSignal } from '@angular/core';
import { PopupHeader } from '../../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../../shared/components/layout/popup-footer/popup-footer';
import { PaymentService } from '../../../../core/services/api/payment.service';
import { ErrorService } from '../../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import {
	PaymentTermResponseModel,
	PaymentTermStageRequestModel,
	UpdatePaymentTermRequestModel,
} from '../../../../core/models/payment/payment-model';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormInput } from '../../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { Button } from '../../../../shared/components/ui-elements/button/button';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-edit-payment-term',
	imports: [PopupHeader, PopupFooter, FormInput, Button],
	templateUrl: './edit-payment-term.html',
	styleUrl: './edit-payment-term.scss',
})
export class EditPaymentTerm {
	// ==================== Inputs ====================
	@Input() paymentTermId: string;

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	isLoading = false;
	showFormError = false;

	// ==================== Data & State ====================
	data: PaymentTermResponseModel = {} as PaymentTermResponseModel;

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private paymentService: PaymentService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal,
		private formBuilder: FormBuilder,
		private cdr: ChangeDetectorRef
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.form = this.formBuilder.group({
			name: ['', [Validators.required]],
			stages: this.formBuilder.array([]),
		});

		this.fetchData();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.paymentService.getPaymentTermById(this.paymentTermId).subscribe({
			next: (data) => {
				this.data = data;

				this.form.get('name')?.setValue(data.name);

				for (let stage of data.stages) {
					(this.form.get('stages') as FormArray)?.controls.push(
						this.formBuilder.group({
							percentage: [
								stage.percentage,
								[Validators.required, Validators.min(0.01), Validators.max(100)],
							],
							milestone: [stage.milestone, [Validators.required]],
						})
					);
				}

				this.cdr.detectChanges();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Action Handlers ====================
	onEdit() {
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

		const model: UpdatePaymentTermRequestModel = {
			name: this.form.get('name')?.value,
			stages: stages,
			isDefault: this.data.isDefault,
		};

		this.paymentService
			.updatePaymentTerm(this.paymentTermId, model)
			.subscribe({
				next: () => {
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

	onOpenDelete() {
		this.activeModal.close('delete');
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
