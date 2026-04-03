import { Component } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import {
	CreateInventoryItemRequestModel,
	GetInventoryCategoryListingRequestModel,
} from '../../../core/models/inventory/inventory-model';
import { InventoryService } from '../../../core/services/api/inventory.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ListingRequestModel } from '../../../core/models/base.model';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-add-item',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './add-item.html',
	styleUrl: './add-item.scss',
})
export class AddItem {
	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	showFormError: boolean = false;
	isLoading: boolean = false;

	// ==================== Dropdowns ====================
	itemUnitDropdownOptions: DropdownMenuOption[] = [];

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
			itemName: ['', [Validators.required, Validators.maxLength(50)]],
			itemDescription: ['', [Validators.required, Validators.maxLength(200)]],
			unit: ['', [Validators.required, Validators.maxLength(20)]],
			pricePerUnit: [0, [Validators.required, Validators.min(0)]],
			rateChangeable: [false],
			tax: [false],
			complimentaryGift: [false],
		});

		this.fetchData();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.inventoryService.getItemUnits(true).subscribe({
			next: (response) => {
				this.itemUnitDropdownOptions = response.map((unit) => ({
					label: unit.unitName,
					value: unit.unit,
				}));
			},
		});
	}

	// ==================== Action Handlers ====================
	onUnitSelect(event: DropdownMenuOption) {
		this.form.get('unit')?.setValue(event?.value);
	}

	onSubmit() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: CreateInventoryItemRequestModel = {
			name: this.form.get('itemName').value,
			description: this.form.get('itemDescription').value,
			unit: this.form.get('unit').value,
			pricePerUnit: this.form.get('pricePerUnit').value as number,
			rateChangeable: this.form.get('rateChangeable').value,
			tax: this.form.get('tax').value,
			complimentaryGift: this.form.get('complimentaryGift').value,
		};

		this.inventoryService
			.createInventoryItem(model)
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
}
