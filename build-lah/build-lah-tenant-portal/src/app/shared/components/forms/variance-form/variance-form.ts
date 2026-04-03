import { CommonModule } from '@angular/common';
import { Component, Input, signal, WritableSignal } from '@angular/core';
import {
	FormArray,
	FormBuilder,
	FormGroup,
	FormsModule,
	ReactiveFormsModule,
	Validators,
} from '@angular/forms';
import { VarianceAccordion } from '../variance-accordion/variance-accordion';
import { FormInput } from '../form-input/form-input';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { DropdownMenuOption } from '../../../../core/models/ui/dropdown-menu';
import {
	GetInventoryCategoryNameResponseModel,
	GetInventoryItemResponseModel,
	ItemUnitResponseModel,
} from '../../../../core/models/inventory/inventory-model';
import { InventoryService } from '../../../../core/services/api/inventory.service';
import { ErrorService } from '../../../../core/services/error.service';
import { BehaviorSubject, forkJoin, Subscription } from 'rxjs';
import {
	VarianceOrderResponseModel,
	VarianceOrderRowResponseModel,
} from '../../../../core/models/project/project-model';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-variance-form',
	imports: [CommonModule, VarianceAccordion, FormInput, FormsModule, ReactiveFormsModule],
	templateUrl: './variance-form.html',
	styleUrl: './variance-form.scss',
})
export class VarianceForm {
	@Input() title: string = '';
	@Input() form: FormGroup;
	@Input() showFormError: boolean;
	@Input() isViewOnly: boolean;

	private categoriesLoadedSubject = new BehaviorSubject<boolean>(false);
	categoriesLoaded$ = this.categoriesLoadedSubject.asObservable();

	categoriesList: WritableSignal<any[]> = signal([]);
	unitDropdownOptions: DropdownMenuOption[] = [
		{ label: '%', value: 'percentage' },
		{ label: 'MYR', value: 'amount' },
	];
	itemUnitDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	itemDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	itemMap: Map<string, GetInventoryItemResponseModel> = new Map();
	isOptionalExpanded: WritableSignal<boolean> = signal(false);
	dataSubscription: Subscription;

	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private inventoryService: InventoryService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder
	) {}

	ngOnInit() {
		this.fetchData();
	}

	fetchData() {
		this.dataSubscription?.unsubscribe();

		const apiCalls: any = [
			this.inventoryService.getAllInventoryCategories(),
			this.inventoryService.getAllInventoryItems(),
			this.inventoryService.getItemUnits(true),
		];

		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: (results: any) => {
				let categoryData, itemData, unitData;

				[categoryData, itemData, unitData] = results;

				this.categoriesList.set(
					(categoryData as GetInventoryCategoryNameResponseModel[]).map((category) => ({
						label: category.name,
						value: category.id,
						isExpanded: false,
					}))
				);

				const categoriesFormArray = this.formBuilder.array([
					...this.categoriesList().map((category) =>
						this.formBuilder.group({
							categoryId: [category.value],
							rows: this.formBuilder.array([]),
						})
					),
				]);
				this.form.setControl('categories', categoriesFormArray);

				this.categoriesLoadedSubject.next(true);

				this.itemMap = new Map(
					(itemData as GetInventoryItemResponseModel[]).map((item) => [item.id, item])
				);

				this.itemDropdownOptions.set(
					(itemData as GetInventoryItemResponseModel[]).map((item) => ({
						label: item.name,
						value: item.id,
					}))
				);

				this.itemUnitDropdownOptions.set(
					(unitData as ItemUnitResponseModel[]).map((unit) => ({
						label: unit.unitName,
						value: unit.unit,
					}))
				);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	populateFormDataWithVarianceData(varianceData: VarianceOrderResponseModel) {
		this.form.get('remarks').setValue(varianceData.remarks);
		this.form.get('description').setValue(varianceData.description);
		this.form.get('showOptional').setValue(varianceData.rows.some((row) => !row.categoryId));
		if (varianceData.discountAmount) {
			this.form.get('totalDiscount').setValue(varianceData.discountAmount);
			this.form.get('totalDiscountUnit').setValue('percentage');
		} else {
			this.form.get('totalDiscount').setValue(varianceData.discountPercentage);
			this.form.get('totalDiscountUnit').setValue('amount');
		}

		this.form.get('showDiscount').setValue(varianceData.showDiscountColumn);
		this.form.get('showTax').setValue(varianceData.showTaxColumn);

		for (const category of this.categoriesList()) {
			const categoryFormGroup = (this.form.get('categories') as FormArray).controls?.find(
				(cat) => cat.get('categoryId')?.value === category.value
			) as FormGroup;

			const rowsFormArray = categoryFormGroup.get('rows') as FormArray;
			const rowsData: VarianceOrderRowResponseModel[] = varianceData.rows
				.filter((row) => row.categoryId === category.value && !row.parentRowId)
				.sort((a, b) => a.index - b.index);

			if (rowsData.length > 0) {
				category.isExpanded = true;
			}

			for (const rowData of rowsData) {
				if (rowData.isSubHeading) {
					const rowFormGroup = this.formBuilder.group({
						id: [rowData.id],
						description: [rowData.description, [Validators.required]],
						isRemarkRequired: [false],
						remarks: [rowData.remarks || ''],
						isSubHeading: [rowData.isSubHeading],
					});

					rowsFormArray.push(rowFormGroup);

					if (this.isViewOnly) {
						rowFormGroup.disable();
					}
				} else {
					const rowFormGroup = this.formBuilder.group({
						id: [rowData.id],
						itemId: [rowData.itemId],
						itemName: [rowData.itemName, [Validators.required]],
						description: [rowData.description, [Validators.required]],
						isRemarkRequired: [false],
						remarks: [rowData.remarks || ''],
						quantity: [rowData.quantity || 0, [Validators.required]],
						unit: [rowData.unit, [Validators.required]],
						discount: [
							(rowData.discountAmount ? rowData.discountAmount : rowData.discountPercentage) || 0,
						],
						discountUnit: [rowData.discountAmount ? 'amount' : 'percentage', [Validators.required]],
						rate: [rowData.unitPrice || 0, [Validators.required]],
						tax: [rowData.taxPercentage || 0],
						isSubHeading: [rowData.isSubHeading],
						subRows: this.formBuilder.array([]),
						isComplimentaryGift: [rowData.complimentaryGift || false],
						isComplimentaryGiftAllowed: [
							this.itemMap.get(rowData.itemId || '')?.complimentaryGift || false,
						],
						isTaxAllowed: [this.itemMap.get(rowData.itemId || '')?.tax || false],
						isRateChangeAllowed: [this.itemMap.get(rowData.itemId || '')?.rateChangeable || false],
						isOmission: [rowData.isOmission || false],
					});
					rowsFormArray.push(rowFormGroup);

					// Handle subRows
					const subRowsFormArray = rowFormGroup.get('subRows') as FormArray;
					const subRowsData = varianceData.rows
						.filter((subRow) => subRow.parentRowId === rowData.id)
						.sort((a, b) => a.index - b.index);
					for (const subRowData of subRowsData) {
						const subRowFormGroup = this.formBuilder.group({
							id: [subRowData.id],
							itemId: [subRowData.itemId],
							itemName: [subRowData.itemName, [Validators.required]],
							description: [subRowData.description, [Validators.required]],
							isRemarkRequired: [false],
							remarks: [subRowData.remarks || ''],
							quantity: [subRowData.quantity || 0, [Validators.required]],
							unit: [subRowData.unit, [Validators.required]],
							discount: [
								(rowData.discountAmount ? rowData.discountAmount : rowData.discountPercentage) || 0,
							],
							discountUnit: [
								subRowData.discountAmount ? 'amount' : 'percentage',
								[Validators.required],
							],
							rate: [subRowData.unitPrice || 0, [Validators.required]],
							tax: [subRowData.taxPercentage || 0],
							isSubHeading: [subRowData.isSubHeading],
							isComplimentaryGift: [subRowData.complimentaryGift || false],
							isComplimentaryGiftAllowed: [
								this.itemMap.get(subRowData.itemId || '')?.complimentaryGift || false,
							],
							isTaxAllowed: [this.itemMap.get(subRowData.itemId || '')?.tax || false],
							isRateChangeAllowed: [
								this.itemMap.get(subRowData.itemId || '')?.rateChangeable || false,
							],
							isOmission: [subRowData.isOmission || false],
						});
						subRowsFormArray.push(subRowFormGroup);
					}

					if (this.isViewOnly) {
						rowFormGroup.disable();
					}
				}
			}
		}

		const optionalRows = varianceData.rows
			.filter((row) => !row.categoryId)
			.sort((a, b) => a.index - b.index);
		const optionalItemsFormArray = this.form.get('optionalItems') as FormArray;
		for (const rowData of optionalRows) {
			const rowFormGroup = this.formBuilder.group({
				id: [rowData.id],
				itemId: [rowData.itemId],
				itemName: [rowData.itemName, [Validators.required]],
				description: [rowData.description, [Validators.required]],
				isRemarkRequired: [false],
				remarks: [rowData.remarks || ''],
				quantity: [rowData.quantity || 0, [Validators.required]],
				unit: [rowData.unit, [Validators.required]],
				discount: [
					(rowData.discountAmount ? rowData.discountAmount : rowData.discountPercentage) || 0,
				],
				discountUnit: [rowData.discountAmount ? 'amount' : 'percentage', [Validators.required]],
				rate: [rowData.unitPrice || 0, [Validators.required]],
				tax: [rowData.taxPercentage || 0],
				isSubHeading: [rowData.isSubHeading],
				subRows: this.formBuilder.array([]),
				isComplimentaryGift: [rowData.complimentaryGift || false],
				isComplimentaryGiftAllowed: [
					this.itemMap.get(rowData.itemId || '')?.complimentaryGift || false,
				],
				isTaxAllowed: [this.itemMap.get(rowData.itemId || '')?.tax || false],
				isRateChangeAllowed: [this.itemMap.get(rowData.itemId || '')?.rateChangeable || false],
				isOmission: [rowData.isOmission || false],
			});

			// Handle SubRows for Optional Items
			const subRowsFormArray = rowFormGroup.get('subRows') as FormArray;
			const subRowsData = varianceData.rows
				.filter((subRow) => subRow.parentRowId === rowData.id)
				.sort((a, b) => a.index - b.index);
			for (const subRowData of subRowsData) {
				const subRowFormGroup = this.formBuilder.group({
					id: [subRowData.id],
					itemId: [subRowData.itemId],
					itemName: [subRowData.itemName, [Validators.required]],
					description: [subRowData.description, [Validators.required]],
					isRemarkRequired: [false],
					remarks: [subRowData.remarks || ''],
					quantity: [subRowData.quantity || 0, [Validators.required]],
					unit: [subRowData.unit, [Validators.required]],
					discount: [
						(rowData.discountAmount ? rowData.discountAmount : rowData.discountPercentage) || 0,
					],
					discountUnit: [
						subRowData.discountAmount ? 'amount' : 'percentage',
						[Validators.required],
					],
					rate: [subRowData.unitPrice || 0, [Validators.required]],
					tax: [subRowData.taxPercentage || 0],
					isSubHeading: [subRowData.isSubHeading],
					isComplimentaryGift: [subRowData.complimentaryGift || false],
					isComplimentaryGiftAllowed: [
						this.itemMap.get(subRowData.itemId || '')?.complimentaryGift || false,
					],
					isTaxAllowed: [this.itemMap.get(subRowData.itemId || '')?.tax || false],
					isRateChangeAllowed: [this.itemMap.get(subRowData.itemId || '')?.rateChangeable || false],
					isOmission: [subRowData.isOmission || false],
				});
				subRowsFormArray.push(subRowFormGroup);
			}

			optionalItemsFormArray.push(rowFormGroup);

			if (this.isViewOnly) {
				rowFormGroup.disable();
			}
		}
	}

	toggleCategory(categoryIndex) {
		const categories = this.categoriesList();
		categories[categoryIndex].isExpanded = !categories[categoryIndex].isExpanded;
		this.categoriesList.set(categories);
	}

	getAllCategoriesFormArray() {
		return this.form.get('categories') as FormArray;
	}

	getRowsFormArray(categoryIndex: number) {
		return this.getAllCategoriesFormArray().at(categoryIndex).get('rows') as FormArray;
	}

	getItemTotalAmount(row: FormGroup): number {
		let total = 0;
		const quantity = Number(row.get('quantity')?.value) || 0;
		const rate = Number(row.get('rate')?.value) || 0;

		total = quantity * rate;

		if (this.form.get('showDiscount')?.value) {
			const discount = Number(row.get('discount')?.value) || 0;

			if (row.get('discountUnit')?.value === 'amount') {
				total -= discount;
			} else if (row.get('discountUnit')?.value === 'percentage') {
				total -= (discount * total) / 100;
			}
		}

		if (this.form.get('showTax')?.value) {
			const tax = Number(row.get('tax')?.value) || 0;

			total += (tax * total) / 100;
		}

		if (row.get('isOmission')?.value) {
			total *= -1;
		}

		return parseFloat(total.toFixed(2));
	}

	getItemTotalAmountWithoutDiscountAndTax(row: any): number {
		let total = 0;
		const quantity = row.get('quantity')?.value || 0;
		const rate = row.get('rate')?.value || 0;

		total = quantity * rate;

		if (row.get('isOmission')?.value) {
			total *= -1;
		}

		return parseFloat(total.toFixed(2));
	}

	getTotalAmount(): number {
		let total = 0;

		(this.form.get('categories') as FormArray)?.controls?.forEach((category) => {
			(category.get('rows') as FormArray)?.controls?.forEach((item) => {
				const itemTotal = this.getItemTotalAmountWithoutDiscountAndTax(item);
				total += itemTotal;

				const subRows = item.get('subRows') as FormArray;
				subRows?.controls?.forEach((subItem) => {
					const subItemTotal = this.getItemTotalAmountWithoutDiscountAndTax(subItem);
					total += subItemTotal;
				});
			});
		});

		return parseFloat(total.toFixed(2));
	}

	getTotalDiscountAmount(): number {
		let totalDiscount = 0;
		(this.form.get('categories') as FormArray)?.controls?.forEach((category) => {
			(category.get('rows') as FormArray)?.controls?.forEach((item) => {
				if (item.get('isSubHeading')?.value) {
					return;
				}

				const quantity = Number(item.get('quantity')?.value) || 0;
				const rate = Number(item.get('rate')?.value) || 0;
				let itemTotal = quantity * rate;
				const discount = Number(item.get('discount')?.value) || 0;

				if (this.form.get('showDiscount')?.value) {
					if (item.get('discountUnit')?.value === 'amount') {
						totalDiscount += discount;
					} else if (item.get('discountUnit')?.value === 'percentage') {
						const discountAmount = (discount * itemTotal) / 100;
						totalDiscount += discountAmount;
					}
				}

				const subRows = item.get('subRows') as FormArray;
				subRows?.controls?.forEach((subItem) => {
					const subQuantity = Number(subItem.get('quantity')?.value) || 0;
					const subRate = Number(subItem.get('rate')?.value) || 0;
					let subItemTotal = subQuantity * subRate;
					const subDiscount = Number(subItem.get('discount')?.value) || 0;

					if (this.form.get('showDiscount')?.value) {
						if (subItem.get('discountUnit')?.value === 'amount') {
							totalDiscount += subDiscount;
						} else if (subItem.get('discountUnit')?.value === 'percentage') {
							const discountAmount = (subDiscount * subItemTotal) / 100;
							totalDiscount += discountAmount;
						}
					}
				});
			});
		});

		return parseFloat(totalDiscount.toFixed(2));
	}

	getTotalTaxAmount(): number {
		let totalTax = 0;
		(this.form.get('categories') as FormArray)?.controls?.forEach((category) => {
			(category.get('rows') as FormArray)?.controls?.forEach((item) => {
				if (item.get('isSubHeading')?.value) {
					return;
				}
				const quantity = Number(item.get('quantity')?.value) || 0;
				const rate = Number(item.get('rate')?.value) || 0;
				let itemTotal = quantity * rate;
				const tax = Number(item.get('tax')?.value) || 0;
				if (this.form.get('showTax')?.value) {
					const taxAmount = (tax * itemTotal) / 100;
					totalTax += taxAmount;
				}

				const subRows = item.get('subRows') as FormArray;
				subRows?.controls?.forEach((subItem) => {
					const subQuantity = Number(subItem.get('quantity')?.value) || 0;
					const subRate = Number(subItem.get('rate')?.value) || 0;
					let subItemTotal = subQuantity * subRate;
					const subTax = Number(subItem.get('tax')?.value) || 0;
					if (this.form.get('showTax')?.value) {
						const taxAmount = (subTax * subItemTotal) / 100;
						totalTax += taxAmount;
					}
				});
			});
		});

		return parseFloat(totalTax.toFixed(2));
	}

	getTotalComplimentaryAmount(): number {
		let totalComplimentary = 0;
		(this.form.get('categories') as FormArray)?.controls?.forEach((category) => {
			(category.get('rows') as FormArray)?.controls?.forEach((item) => {
				if (item.get('isSubHeading')?.value || !item.get('isComplimentaryGift')?.value) {
					return;
				}
				const quantity = Number(item.get('quantity')?.value) || 0;
				const rate = Number(item.get('rate')?.value) || 0;
				let itemTotal = quantity * rate;
				totalComplimentary += itemTotal;

				const subRows = item.get('subRows') as FormArray;
				subRows?.controls?.forEach((subItem) => {
					if (!subItem.get('isComplimentaryGift')?.value) {
						return;
					}
					const subQuantity = Number(subItem.get('quantity')?.value) || 0;
					const subRate = Number(subItem.get('rate')?.value) || 0;
					let subItemTotal = subQuantity * subRate;
					totalComplimentary += subItemTotal;
				});
			});
		});

		return parseFloat(totalComplimentary.toFixed(2));
	}

	getFinalAmount(): number {
		let final = 0;
		const totalAmount = this.getTotalAmount();
		const totalTax = this.getTotalTaxAmount();
		const totalDiscount = this.getTotalDiscountAmount();
		const totalComplimentary = this.getTotalComplimentaryAmount();

		final = totalAmount + totalTax - totalDiscount - totalComplimentary;

		const lumSupDiscount = Number(this.form.get('totalDiscount')?.value) || 0;
		if (this.form.get('totalDiscountUnit')?.value === 'amount') {
			final -= lumSupDiscount;
		} else if (this.form.get('totalDiscountUnit')?.value === 'percentage') {
			final -= (lumSupDiscount * totalAmount) / 100;
		}

		return parseFloat(final.toFixed(2));
	}

	getSummaryTotalDiscount(): number {
		let totalDiscount = this.getTotalDiscountAmount();
		const lumSupDiscount = Number(this.form.get('totalDiscount')?.value) || 0;
		const totalAmount = this.getTotalAmount();
		if (this.form.get('totalDiscountUnit')?.value === 'amount') {
			totalDiscount += lumSupDiscount;
		} else if (this.form.get('totalDiscountUnit')?.value === 'percentage') {
			totalDiscount += (lumSupDiscount * totalAmount) / 100;
		}
		return parseFloat(totalDiscount.toFixed(2));
	}

	toggleOptional() {
		this.isOptionalExpanded.set(!this.isOptionalExpanded());
	}

	getOptionalRowsFormArray() {
		return this.form.get('optionalItems') as FormArray;
	}

	getFinalOptionalAmount(): number {
		let final = 0;
		const optionalRows = this.getOptionalRowsFormArray() as FormArray;
		optionalRows?.controls?.forEach((item) => {
			if (item.get('isSubHeading')?.value) {
				return;
			}
			const quantity = Number(item.get('quantity')?.value) || 0;
			const rate = Number(item.get('rate')?.value) || 0;
			let itemTotal = quantity * rate;
			const discount = Number(item.get('discount')?.value) || 0;
			if (this.form.get('showDiscount')?.value) {
				if (item.get('discountUnit')?.value === 'amount') {
					itemTotal -= discount;
				} else if (item.get('discountUnit')?.value === 'percentage') {
					itemTotal -= (discount * itemTotal) / 100;
				}
			}
			const tax = Number(item.get('tax')?.value) || 0;
			if (this.form.get('showTax')?.value) {
				itemTotal += (tax * itemTotal) / 100;
			}
			final += itemTotal;
		});
		return parseFloat(final.toFixed(2));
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
}
