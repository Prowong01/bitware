import { Component, Input } from '@angular/core';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InventoryService } from '../../../core/services/api/inventory.service';
import { ErrorService } from '../../../core/services/error.service';
import { PopupService } from '../../../shared/services/popup.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import {
	GetInventoryItemResponseModel,
	ItemUnitResponseModel,
	UpdateInventoryItemRequestModel,
} from '../../../core/models/inventory/inventory-model';
import { DeleteItem } from '../delete-item/delete-item';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { forkJoin } from 'rxjs';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-edit-item',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './edit-item.html',
	styleUrl: './edit-item.scss',
})
export class EditItem {
	// ==================== Inputs ====================
	@Input() itemId: string;
	@Input() categoriesDropdownOptions: DropdownMenuOption[] = [];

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

		this.getData();
	}

	// ==================== Data Fetching ====================
	getData() {
		const apiCalls = [
			this.inventoryService.getInventoryItemById(this.itemId),
			this.inventoryService.getItemUnits(true),
		];

		forkJoin(apiCalls).subscribe({
			next: ([itemResponse, unitsResponse]) => {
				this.form.patchValue({
					itemName: (itemResponse as GetInventoryItemResponseModel).name,
					itemDescription: (itemResponse as GetInventoryItemResponseModel).description,
					unit: (itemResponse as GetInventoryItemResponseModel).unit,
					pricePerUnit: (itemResponse as GetInventoryItemResponseModel).pricePerUnit,
					rateChangeable: (itemResponse as GetInventoryItemResponseModel).rateChangeable,
					tax: (itemResponse as GetInventoryItemResponseModel).tax,
					complimentaryGift: (itemResponse as GetInventoryItemResponseModel).complimentaryGift,
				});

				this.itemUnitDropdownOptions = (unitsResponse as ItemUnitResponseModel[]).map((unit) => ({
					label: unit.unitName,
					value: unit.unit,
				}));
			},
			error: (error) => {
				this.errorService.showError(error);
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

		const model: UpdateInventoryItemRequestModel = {
			id: this.itemId,
			name: this.form.get('itemName').value,
			description: this.form.get('itemDescription').value,
			unit: this.form.get('unit').value,
			pricePerUnit: this.form.get('pricePerUnit').value,
			rateChangeable: this.form.get('rateChangeable').value,
			tax: this.form.get('tax').value,
			complimentaryGift: this.form.get('complimentaryGift').value,
		};

		this.inventoryService
			.updateInventoryItemById(this.itemId, model)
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
}
