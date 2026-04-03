import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
	AbstractControl,
	FormArray,
	FormBuilder,
	FormControl,
	FormGroup,
	FormsModule,
	ReactiveFormsModule,
	Validators,
} from '@angular/forms';
import { FormInput } from '../form-input/form-input';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import {
	CdkDrag,
	CdkDragDrop,
	CdkDragHandle,
	CdkDropList,
	moveItemInArray,
	transferArrayItem,
} from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { DropdownMenuOption } from '../../../../core/models/ui/dropdown-menu';
import { GetInventoryItemResponseModel } from '../../../../core/models/inventory/inventory-model';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-variance-accordion',
	imports: [
		ReactiveFormsModule,
		FormInput,
		NgbDropdownModule,
		CdkDropList,
		CdkDrag,
		CdkDragHandle,
		CommonModule,
		FormsModule,
	],
	templateUrl: './variance-accordion.html',
	styleUrl: './variance-accordion.scss',
})
export class VarianceAccordion {
	@Input() label: string = 'Items';
	@Input() isExpanded: boolean = false;
	@Input() rowsFormArray: FormArray;
	@Input() showFormError: boolean;
	@Input() referenceIndex: number | null = null;
	@Input() showDiscount: FormControl = new FormControl(true);
	@Input() showTax: FormControl = new FormControl(true);
	@Input() startingItemIndex: number = 0;
	@Input() itemDropdownOptions: DropdownMenuOption[] = [];
	@Input() itemUnitDropdownOptions: DropdownMenuOption[] = [];
	@Input() itemMap: Map<string, GetInventoryItemResponseModel> = new Map();
	@Input() isViewOnly: boolean = false;
	@Input() isComplimentaryGiftAllowed: boolean = true;
	@Output() referenceIndexPassed = new EventEmitter<number | null>();

	unitDropdownOptions: DropdownMenuOption[] = [
		{ label: '%', value: 'percentage' },
		{ label: 'MYR', value: 'amount' },
	];

	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(private formBuilder: FormBuilder) {}

	getSubRowsFormArray(rowIndex: number) {
		return this.rowsFormArray.at(rowIndex).get('subRows') as FormArray;
	}

	drop(event: CdkDragDrop<AbstractControl[]>) {
		if (event.previousContainer === event.container) {
			moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
		} else {
			transferArrayItem(
				event.previousContainer.data,
				event.container.data,
				event.previousIndex,
				event.currentIndex
			);
		}
	}

	convertToFormGroup(control: AbstractControl): FormGroup {
		return control as FormGroup;
	}

	addItem(currentIndex: number | null = null) {
		if (currentIndex !== null) {
			this.rowsFormArray.insert(
				currentIndex + 1,
				this.formBuilder.group({
					id: [crypto.randomUUID(), [Validators.required]],
					itemId: [''],
					itemName: ['', [Validators.required]],
					description: ['', [Validators.required]],
					isRemarkRequired: [false],
					remarks: [''],
					quantity: [0, [Validators.required]],
					unit: ['', [Validators.required]],
					discount: [0],
					discountUnit: ['percentage', [Validators.required]],
					rate: [0, [Validators.required]],
					tax: [0],
					isSubHeading: [false],
					subRows: this.formBuilder.array([]),
					isComplimentaryGift: [false],
					isComplimentaryGiftAllowed: [true],
					isTaxAllowed: [true],
					isRateChangeAllowed: [true],
					isOmission: [false],
				})
			);
		} else {
			this.rowsFormArray.push(
				this.formBuilder.group({
					id: [crypto.randomUUID(), [Validators.required]],
					itemId: [''],
					itemName: ['', [Validators.required]],
					description: ['', [Validators.required]],
					isRemarkRequired: [false],
					remarks: [''],
					quantity: [0, [Validators.required]],
					unit: ['', [Validators.required]],
					discount: [0],
					discountUnit: ['percentage', [Validators.required]],
					rate: [0, [Validators.required]],
					tax: [0],
					isSubHeading: [false],
					subRows: this.formBuilder.array([]),
					isComplimentaryGift: [false],
					isComplimentaryGiftAllowed: [true],
					isTaxAllowed: [true],
					isRateChangeAllowed: [true],
					isOmission: [false],
				})
			);
		}

		if (this.referenceIndex !== null && this.isExpanded == false) {
			this.referenceIndexPassed.emit(this.referenceIndex);
		}
	}

	removeItem(rowIndex: number) {
		this.rowsFormArray.removeAt(rowIndex);
	}

	duplicateItem(rowIndex: number) {
		const itemToDuplicate = this.rowsFormArray.at(rowIndex) as FormGroup;
		const duplicatedItem = this.formBuilder.group({
			id: [crypto.randomUUID(), [Validators.required]],
			itemId: [itemToDuplicate.get('itemId')?.value],
			itemName: [itemToDuplicate.get('itemName')?.value, [Validators.required]],
			description: [itemToDuplicate.get('description')?.value, [Validators.required]],
			isRemarkRequired: [itemToDuplicate.get('isRemarkRequired')?.value],
			remarks: [itemToDuplicate.get('remarks')?.value],
			quantity: [itemToDuplicate.get('quantity')?.value, [Validators.required]],
			unit: [itemToDuplicate.get('unit')?.value, [Validators.required]],
			discount: [itemToDuplicate.get('discount')?.value],
			discountUnit: [itemToDuplicate.get('discountUnit')?.value, [Validators.required]],
			rate: [itemToDuplicate.get('rate')?.value, [Validators.required]],
			tax: [itemToDuplicate.get('tax')?.value],
			isSubHeading: [itemToDuplicate.get('isSubHeading')?.value],
			subRows: itemToDuplicate.get('subRows') as FormArray,
			isComplimentaryGift: [itemToDuplicate.get('isComplimentaryGift')?.value],
			isComplimentaryGiftAllowed: [itemToDuplicate.get('isComplimentaryGiftAllowed')?.value],
			isTaxAllowed: [itemToDuplicate.get('isTaxAllowed')?.value],
			isRateChangeAllowed: [itemToDuplicate.get('isRateChangeAllowed')?.value],
			isOmission: [itemToDuplicate.get('isOmission')?.value],
		});
		this.rowsFormArray.insert(rowIndex + 1, duplicatedItem);
	}

	addSubItem(rowIndex: number, currentIndex: number | null = null) {
		const item = this.rowsFormArray.at(rowIndex);
		const subRows = item.get('subRows') as FormArray;

		if (currentIndex !== null) {
			subRows.insert(
				currentIndex + 1,
				this.formBuilder.group({
					id: [crypto.randomUUID(), [Validators.required]],
					itemId: [''],
					itemName: ['', [Validators.required]],
					description: ['', [Validators.required]],
					isRemarkRequired: [false],
					remarks: [''],
					quantity: [0, [Validators.required]],
					unit: ['', [Validators.required]],
					discount: [0],
					discountUnit: ['percentage', [Validators.required]],
					rate: [0, [Validators.required]],
					tax: [0],
					isSubHeading: [false],
					isComplimentaryGift: [false],
					isComplimentaryGiftAllowed: [true],
					isTaxAllowed: [true],
					isRateChangeAllowed: [true],
					isOmission: [false],
				})
			);
		} else {
			subRows.push(
				this.formBuilder.group({
					id: [crypto.randomUUID(), [Validators.required]],
					itemId: [''],
					itemName: ['', [Validators.required]],
					description: ['', [Validators.required]],
					isRemarkRequired: [false],
					remarks: [''],
					quantity: [0, [Validators.required]],
					unit: ['', [Validators.required]],
					discount: [0],
					discountUnit: ['percentage', [Validators.required]],
					rate: [0, [Validators.required]],
					tax: [0],
					isSubHeading: [false],
					isComplimentaryGift: [false],
					isComplimentaryGiftAllowed: [true],
					isTaxAllowed: [true],
					isRateChangeAllowed: [true],
					isOmission: [false],
				})
			);
		}
	}

	removeSubItem(rowIndex: number, subItemIndex: number) {
		const item = this.rowsFormArray.at(rowIndex);
		const subRows = item.get('subRows') as FormArray;
		subRows.removeAt(subItemIndex);
	}

	duplicateSubItem(rowIndex: number, subItemIndex: number) {
		const item = this.rowsFormArray.at(rowIndex);
		const subRows = item.get('subRows') as FormArray;
		const subItemToDuplicate = subRows.at(subItemIndex) as FormGroup;
		const duplicatedSubItem = this.formBuilder.group({
			id: [crypto.randomUUID(), [Validators.required]],
			itemId: [subItemToDuplicate.get('itemId')?.value],
			itemName: [subItemToDuplicate.get('itemName')?.value, [Validators.required]],
			description: [subItemToDuplicate.get('description')?.value, [Validators.required]],
			isRemarkRequired: [subItemToDuplicate.get('isRemarkRequired')?.value],
			remarks: [subItemToDuplicate.get('remarks')?.value],
			quantity: [subItemToDuplicate.get('quantity')?.value, [Validators.required]],
			unit: [subItemToDuplicate.get('unit')?.value, [Validators.required]],
			discount: [subItemToDuplicate.get('discount')?.value],
			discountUnit: [subItemToDuplicate.get('discountUnit')?.value, [Validators.required]],
			rate: [subItemToDuplicate.get('rate')?.value, [Validators.required]],
			tax: [subItemToDuplicate.get('tax')?.value],
			isSubHeading: [subItemToDuplicate.get('isSubHeading')?.value],
			isComplimentaryGift: [subItemToDuplicate.get('isComplimentaryGift')?.value],
			isComplimentaryGiftAllowed: [subItemToDuplicate.get('isComplimentaryGiftAllowed')?.value],
			isTaxAllowed: [subItemToDuplicate.get('isTaxAllowed')?.value],
			isRateChangeAllowed: [subItemToDuplicate.get('isRateChangeAllowed')?.value],
			isOmission: [subItemToDuplicate.get('isOmission')?.value],
		});
		subRows.insert(subItemIndex + 1, duplicatedSubItem);
	}

	addSubHeading(currentIndex: number | null = null) {
		if (currentIndex !== null) {
			this.rowsFormArray.insert(
				currentIndex + 1,
				this.formBuilder.group({
					id: [crypto.randomUUID(), [Validators.required]],
					description: ['', [Validators.required]],
					isSubHeading: [true],
				})
			);
		} else {
			this.rowsFormArray.push(
				this.formBuilder.group({
					id: [crypto.randomUUID(), [Validators.required]],
					description: ['', [Validators.required]],
					isSubHeading: [true],
				})
			);
		}

		if (this.referenceIndex !== null && this.isExpanded == false) {
			this.referenceIndexPassed.emit(this.referenceIndex);
		}
	}

	removeSubHeading(rowIndex: number) {
		this.rowsFormArray.removeAt(rowIndex);
	}

	getIndex(rowIndex: number): number {
		let index = this.startingItemIndex;

		index +=
			this.rowsFormArray?.controls
				?.slice(0, rowIndex + 1)
				.filter((row) => !row.get('isSubHeading')?.value).length - 1;
		return index + 1;
	}

	getSubIndex(rowIndex: number, subItemIndex: number): number {
		let index = this.startingItemIndex;

		const item = this.rowsFormArray.at(rowIndex);
		const subRows = item.get('subRows') as FormArray;
		index +=
			subRows?.controls?.slice(0, subItemIndex + 1).filter((row) => !row.get('isSubHeading')?.value)
				.length - 1;
		return index + 1;
	}

	toggleSubRemark(rowIndex: number, subItemIndex: number) {
		const item = this.rowsFormArray.at(rowIndex);
		const subRows = item.get('subRows') as FormArray;
		const subItem = subRows.at(subItemIndex) as FormGroup;
		const currentValue = subItem.get('isRemarkRequired')?.value;
		subItem.get('isRemarkRequired')?.setValue(!currentValue);
	}

	toggleRemark(rowIndex: number) {
		const item = this.rowsFormArray.at(rowIndex) as FormGroup;
		const currentValue = item.get('isRemarkRequired')?.value;
		item.get('isRemarkRequired')?.setValue(!currentValue);
	}

	populateRowItem(selected: DropdownMenuOption | null, rowIndex: number) {
		const row = this.rowsFormArray.at(rowIndex) as FormGroup;

		if (!selected) {
			row.get('itemId')?.setValue('');
			row.get('isComplimentaryGiftAllowed')?.setValue(true);
			row.get('isTaxAllowed')?.setValue(true);
			row.get('isRateChangeAllowed')?.setValue(true);
			row.get('tax')?.enable();
			if (this.isViewOnly) {
				row.get('isComplimentaryGift')?.disable();
				row.get('isOmission')?.disable();
			} else {
				row.get('isComplimentaryGift')?.enable();
				row.get('isOmission')?.enable();
			}

			row.get('rate')?.enable();
			return;
		}

		const item = this.itemMap.get(selected?.value);

		if (item) {
			row.get('itemId')?.setValue(item.id);
			row.get('description')?.setValue(item.description || '');
			row.get('rate')?.setValue(item.pricePerUnit || 0);
			row.get('unit')?.setValue(item.unit || '');
			row.get('isComplimentaryGiftAllowed')?.setValue(item.complimentaryGift || false);
			row.get('isTaxAllowed')?.setValue(item.tax || false);
			row.get('isRateChangeAllowed')?.setValue(item.rateChangeable || false);

			if (!item.tax) {
				row.get('tax')?.setValue(0);
				row.get('tax')?.disable();
			}

			if (!item.complimentaryGift) {
				row.get('isComplimentaryGift')?.setValue(false);
				row.get('isComplimentaryGift')?.disable();
			}

			if (!item.rateChangeable) {
				row.get('rate')?.disable();
			}
		}
	}

	populateSubRowItem(selected: DropdownMenuOption | null, rowIndex: number, subRowIndex: number) {
		const row = this.rowsFormArray.at(rowIndex);
		const subRows = row.get('subRows') as FormArray;
		const subRow = subRows.at(subRowIndex) as FormGroup;

		if (!selected) {
			subRow.get('itemId')?.setValue('');
			subRow.get('isComplimentaryGiftAllowed')?.setValue(true);
			subRow.get('isTaxAllowed')?.setValue(true);
			subRow.get('isRateChangeAllowed')?.setValue(true);
			subRow.get('tax')?.enable();

			if (this.isViewOnly) {
				subRow.get('isComplimentaryGift')?.disable();
				subRow.get('isOmission')?.disable();
			} else {
				subRow.get('isComplimentaryGift')?.enable();
				subRow.get('isOmission')?.enable();
			}
			row.get('rate')?.enable();
			return;
		}

		const item = this.itemMap.get(selected?.value);

		if (item) {
			subRow.get('itemId')?.setValue(item.id);
			subRow.get('description')?.setValue(item.description || '');
			subRow.get('rate')?.setValue(item.pricePerUnit || 0);
			subRow.get('unit')?.setValue(item.unit || '');
			subRow.get('isComplimentaryGiftAllowed')?.setValue(item.complimentaryGift || false);
			subRow.get('isTaxAllowed')?.setValue(item.tax || false);
			subRow.get('isRateChangeAllowed')?.setValue(item.rateChangeable || false);

			if (!item.tax) {
				subRow.get('tax')?.setValue(0);
				subRow.get('tax')?.disable();
			}

			if (!item.complimentaryGift) {
				subRow.get('isComplimentaryGift')?.setValue(false);
				subRow.get('isComplimentaryGift')?.disable();
			}

			if (!item.rateChangeable) {
				subRow.get('rate')?.disable();
			}
		}
	}

	populateRowUnit(selected: DropdownMenuOption, rowIndex: number) {
		this.rowsFormArray.at(rowIndex).get('unit')?.setValue(selected.value);
	}

	populateSubRowUnit(selected: DropdownMenuOption, rowIndex: number, subRowIndex: number) {
		const row = this.rowsFormArray.at(rowIndex);
		const subRows = row.get('subRows') as FormArray;
		const subRow = subRows.at(subRowIndex) as FormGroup;
		subRow.get('unit')?.setValue(selected.value);
	}

	getDiscountUnitPatchIndex(discountUnit: string): number {
		let index = this.unitDropdownOptions.findIndex(
			(unitOption) => unitOption.value === discountUnit
		);

		if (index === -1) {
			index = 0;
		}
		return index;
	}

	getItemTotalAmount(row: FormGroup): number {
		let total = 0;
		const quantity = Number(row.get('quantity')?.value) || 0;
		const rate = Number(row.get('rate')?.value) || 0;

		total = quantity * rate;

		if (this.showDiscount?.value) {
			const discount = Number(row.get('discount')?.value) || 0;

			if (row.get('discountUnit')?.value === 'amount') {
				total -= discount;
			} else if (row.get('discountUnit')?.value === 'percentage') {
				total -= (discount * total) / 100;
			}
		}

		if (this.showTax?.value) {
			const tax = Number(row.get('tax')?.value) || 0;

			total += (tax * total) / 100;
		}

		if (row.get('isOmission')?.value) {
			total *= -1;
		}

		return parseFloat(total.toFixed(2));
	}
}
