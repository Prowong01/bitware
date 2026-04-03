import { Component } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { CdkObserveContent } from '@angular/cdk/observers';
import { CreateInventoryCategoryRequestModel } from '../../../core/models/inventory/inventory-model';
import { InventoryService } from '../../../core/services/api/inventory.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-add-category',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './add-category.html',
	styleUrl: './add-category.scss',
})
export class AddCategory {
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
		private inventoryService: InventoryService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.form = this.formBuilder.group({
			categoryName: ['', [Validators.required, Validators.maxLength(50)]],
			displayOrder: [1, [Validators.required, Validators.min(1)]],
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

		const model: CreateInventoryCategoryRequestModel = {
			name: this.form.get('categoryName').value,
			displayOrder: this.form.get('displayOrder').value,
		};

		this.inventoryService
			.createInventoryCategory(model)
			.subscribe({
				next: (response) => {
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
