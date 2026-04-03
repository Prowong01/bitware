import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import {
	FormBuilder,
	FormControl,
	FormGroup,
	ReactiveFormsModule,
	Validators,
} from '@angular/forms';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { InventoryService } from '../../../core/services/api/inventory.service';
import { ErrorService } from '../../../core/services/error.service';
import { PopupService } from '../../../shared/services/popup.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DeleteCategory } from '../delete-category/delete-category';
import { UpdateInventoryCategoryRequestModel } from '../../../core/models/inventory/inventory-model';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-edit-category',
	imports: [PopupHeader, FormInput, PopupFooter, ReactiveFormsModule],
	templateUrl: './edit-category.html',
	styleUrl: './edit-category.scss',
})
export class EditCategory {
	// ==================== Inputs ====================
	@Input() categoryId: string;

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

		this.getData();
	}

	// ==================== Data Fetching ====================
	getData() {
		this.inventoryService.getInventoryCategoryById(this.categoryId).subscribe({
			next: (response) => {
				this.form.patchValue({
					categoryName: response.name,
					displayOrder: response.displayOrder,
				});
			},
			error: (error) => {
				this.errorService.showError(error);
			},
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

		const model: UpdateInventoryCategoryRequestModel = {
			id: this.categoryId,
			name: this.form.get('categoryName').value,
			displayOrder: this.form.get('displayOrder').value,
		};

		this.inventoryService.updateInventoryCategoryById(this.categoryId, model).subscribe({
			next: () => {
				this.activeModal.close(true);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	onOpenDelete() {
		this.activeModal.close('delete');
	}
}
