import { Component } from '@angular/core';
import { PopupFooter } from '../../../../shared/components/layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { AdminSettingService } from '../../../../core/services/api/admin-setting.service';
import { ErrorService } from '../../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CreateCompanyBankDetailsRequestModel } from '../../../../core/models/tenant/tenant-model';
import { DropdownMenuOption } from '../../../../core/models/ui/dropdown-menu';
import { BankDescription, FormInputType } from '../../../../core/models/ui/enum';
import { PopupHeader } from '../../../../shared/components/layout/popup-header/popup-header';
import { FormInput } from '../../../../shared/components/forms/form-input/form-input';

@Component({
	selector: 'app-add-company-bank',
	imports: [PopupFooter, PopupHeader, FormInput],
	templateUrl: './add-company-bank.html',
	styleUrl: './add-company-bank.scss',
})
export class AddCompanyBank {
	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	isLoading = false;
	showFormError = false;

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

		const model: CreateCompanyBankDetailsRequestModel = {
			bankName: this.form.get('bankName').value,
			accountNumber: this.form.get('accountNumber').value,
			accountName: this.form.get('accountName').value,
		};

		this.adminSettingService
			.createCompanyBankDetails(model)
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
}
