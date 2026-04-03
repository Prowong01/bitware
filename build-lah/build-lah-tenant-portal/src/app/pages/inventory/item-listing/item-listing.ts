import {
	Component,
	Inject,
	Input,
	PLATFORM_ID,
	signal,
	ViewChild,
	WritableSignal,
} from '@angular/core';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormControl } from '@angular/forms';
import { Subscription } from 'rxjs';
import { InventoryService } from '../../../core/services/api/inventory.service';
import {
	GetInventoryItemListingRequestModel,
	GetInventoryItemResponseModel,
} from '../../../core/models/inventory/inventory-model';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { DropdownMenu } from '../../../shared/components/forms/dropdown-menu/dropdown-menu';
import { ErrorService } from '../../../core/services/error.service';
import { TableActionModel, TableHeader } from '../../../core/models/ui/table';
import { FormInputType, SortOrder, TableColumnType } from '../../../core/models/ui/enum';
import { Table } from '../../../shared/components/data-display/table/table';
import { EditItem } from '../edit-item/edit-item';
import { DeleteItem } from '../delete-item/delete-item';
import { PopupService } from '../../../shared/services/popup.service';
import { isPlatformBrowser } from '@angular/common';

@Component({
	selector: 'app-item-listing',
	imports: [FormInput, Table],
	templateUrl: './item-listing.html',
	styleUrl: './item-listing.scss',
})
export class ItemListing {
	// ==================== Inputs ====================
	@Input() showFilter: boolean = false;
	@ViewChild('categoryDropdown') categoryDropdown: DropdownMenu;

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;
	searchTermSubscription: Subscription;

	// ==================== Dropdowns ====================
	categoriesDropdownOptions: DropdownMenuOption[] = [];

	// ==================== Table State ====================
	searchTerm: FormControl = new FormControl('');
	selectedCategory: WritableSignal<string> = signal('');
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('Name');
	isOrderDesc: WritableSignal<boolean> = signal(false);
	data: WritableSignal<GetInventoryItemResponseModel[]> = signal([]);
	headers: TableHeader[] = [
		{
			label: 'Item Name',
			key: 'name',
			type: TableColumnType.default,
			sortProperty: 'Name',
			sortable: true,
			sortOrder: SortOrder.asc,
		},
		{
			label: 'Unit',
			key: 'unit',
			type: TableColumnType.default,
			sortProperty: 'Unit',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Rate (MYR)',
			key: 'pricePerUnit',
			type: TableColumnType.currency,
			sortProperty: 'PricePerUnit',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Rate Changeable',
			key: 'rateChangeable',
			type: TableColumnType.boolean,
			sortProperty: 'RateChangeable',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Tax Applicable',
			key: 'tax',
			type: TableColumnType.boolean,
			sortProperty: 'Tax',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Complimentary Allowed',
			key: 'complimentaryGift',
			type: TableColumnType.boolean,
			sortProperty: 'ComplimentaryGift',
			sortable: true,
			sortOrder: SortOrder.none,
		},
	];
	actions: TableActionModel[] = [
		{
			label: 'Edit',
			icon: '',
			onClick: this.editItem.bind(this),
		},
		{
			label: 'Delete',
			icon: '',
			onClick: this.deleteItem.bind(this),
			isDeleteAction: true,
		},
	];

	// ==================== Reassigned Variables ====================
	FormInputType = FormInputType;

	constructor(
		private inventoryService: InventoryService,
		private errorService: ErrorService,
		private popupService: PopupService,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		if (isPlatformBrowser(this.platformId)) {
			// this.getCategoriesDropdownOptions();
			this.fetchData();
		}

		this.searchTermSubscription = this.searchTerm.valueChanges.subscribe(() => {
			this.currentPage.set(1);
			this.fetchData();
		});
	}

	ngOnDestroy() {
		this.searchTermSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.dataSubscription?.unsubscribe();

		const model: GetInventoryItemListingRequestModel = {
			keywords: this.searchTerm.value,
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
		};

		this.dataSubscription = this.inventoryService.getInventoryItems(model).subscribe({
			next: (response) => {
				this.data.set(response.data);
				this.totalItems.set(response.totalCount);
				this.currentPage.set(response.pageIndex);
				this.itemsPerPage.set(response.take);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Action Handlers ====================
	clearFilters() {
		this.searchTerm.setValue('');
		// this.selectedCategory.set(null);
		// this.categoryDropdown.clearSelection();
		this.currentPage.set(1);
		this.fetchData();
	}

	onPageSizeChange(newPageSize: number) {
		this.itemsPerPage.set(newPageSize);
		this.currentPage.set(1);
		this.fetchData();
	}

	onPageChange(newPage: number) {
		this.currentPage.set(newPage);
		this.fetchData();
	}

	onSortChange(header: TableHeader) {
		if (header.sortProperty === this.sortBy()) {
			this.isOrderDesc.set(header.sortOrder === SortOrder.asc ? false : true);
		} else {
			this.sortBy.set(header.sortProperty || header.key);
			this.isOrderDesc.set(false);
		}

		this.fetchData();
	}

	export() {
		const model: GetInventoryItemListingRequestModel = {
			keywords: this.searchTerm.value,
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
		};

		this.inventoryService.exportInventoryItems(model).subscribe({
			next: (response) => {
				const blob = new Blob([response], {
					type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				});
				const url = window.URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = 'inventory-items.xlsx';
				a.click();
				window.URL.revokeObjectURL(url);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	downloadTemplate() {
		this.inventoryService.downloadItemTemplate().subscribe({
			next: (response) => {
				const blob = new Blob([response], {
					type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				});
				const url = window.URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = 'inventory-item-template.xlsx';
				a.click();
				window.URL.revokeObjectURL(url);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	importFromExcel(file: File) {
		this.inventoryService.batchUploadInventoryItems(file).subscribe({
			next: (response) => {
				this.popupService.openLoading();

				this.fetchData();

				if (response.errorCount > 0) {
					const error = response.errors[0];
					this.errorService.showError({
						message: `Batch upload completed with errors. First error: Field: ${error.field} - Row ${error.row} - ${error.message}`,
					});
				}

				this.popupService.open(
					{
						title: 'Import Successful',
						message: `<div>Imported ${response.successCount} items.</div>
					<div>Updated ${response.editedCount} items.</div>`,
					},
					{
						size: 'sm',
					}
				);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Popup Handlers ====================
	editItem(item: GetInventoryItemResponseModel) {
		const popup = this.popupService.openCustom(EditItem);
		popup.componentInstance.itemId = item.id;
		popup.componentInstance.categoriesDropdownOptions = this.categoriesDropdownOptions;
		popup.result.then((result: any) => {
			if (result === 'delete') {
				this.deleteItem(item);
			} else if (result) {
				this.fetchData();
			}
		});
	}

	deleteItem(item: GetInventoryItemResponseModel) {
		const popup = this.popupService.openCustom(DeleteItem);
		popup.componentInstance.itemId = item.id;
		popup.result.then((result: any) => {
			if (result) {
				this.fetchData();
			}
		});
	}
}
