import { Component, Input } from '@angular/core';
import { FormInput } from '../../../../shared/components/forms/form-input/form-input';
import { PopupFooter } from '../../../../shared/components/layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DropdownMenuOption } from '../../../../core/models/ui/dropdown-menu';
import { BankDescription, FormInputType } from '../../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { AdminSettingService } from '../../../../core/services/api/admin-setting.service';
import { ErrorService } from '../../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { UpdateCompanyBankDetailsRequestModel } from '../../../../core/models/tenant/tenant-model';
import { PopupHeader } from '../../../../shared/components/layout/popup-header/popup-header';

@Component({
	selector: 'app-edit-company-bank',
	imports: [FormInput, PopupFooter, PopupHeader],
	templateUrl: './edit-company-bank.html',
	styleUrl: './edit-company-bank.scss',
})
export class EditCompanyBank {
	// ==================== Inputs ====================
	@Input() bankDetailsId: string;

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	isLoading = false;
	showFormError = false;
	patchIndex: number = 0;

	// ==================== Dropdowns ====================
	bankDropdownOptions: DropdownMenuOption[] = Object.entries(BankDescription).map(
		([key, value]) => ({
			label: value,
			value: key,
		})
	);

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private formBuilder: FormBuilder,
		private adminSettingService: AdminSettingService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.form = this.formBuilder.group({
			bankName: ['', [Validators.required]],
			accountName: ['', [Validators.required]],
			accountNumber: ['', [Validators.required]],
		});

		this.fetchData();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.adminSettingService.getCompanyBankDetailsById(this.bankDetailsId).subscribe({
			next: (result) => {
				this.form.get('bankName').setValue(result.bankName);
				this.form.get('accountName').setValue(result.accountName);
				this.form.get('accountNumber').setValue(result.accountNumber);

				this.patchIndex = this.bankDropdownOptions.findIndex((bank) => {
					bank.label == result.bankName;
				});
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

		const model: UpdateCompanyBankDetailsRequestModel = {
			bankName: this.form.get('bankName').value,
			accountNumber: this.form.get('accountNumber').value,
			accountName: this.form.get('accountName').value,
		};

		this.adminSettingService
			.updateCompanyBankDetails(this.bankDetailsId, model)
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

	onOpenDelete() {
		this.activeModal.close('delete');
	}
}
