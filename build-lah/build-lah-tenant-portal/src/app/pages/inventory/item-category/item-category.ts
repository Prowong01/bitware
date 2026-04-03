import { Component, Inject, Input, PLATFORM_ID, signal, WritableSignal } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ListingRequestModel } from '../../../core/models/base.model';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { Subscription } from 'rxjs';
import { Table } from '../../../shared/components/data-display/table/table';
import { TableActionModel, TableHeader } from '../../../core/models/ui/table';
import { FormInputType, SortOrder, TableColumnType } from '../../../core/models/ui/enum';
import { PopupService } from '../../../shared/services/popup.service';
import { EditCategory } from '../edit-category/edit-category';
import { DeleteCategory } from '../delete-category/delete-category';
import { ErrorService } from '../../../core/services/error.service';
import { InventoryService } from '../../../core/services/api/inventory.service';
import { isPlatformBrowser } from '@angular/common';
import {
	GetInventoryCategoryListingRequestModel,
	GetInventoryCategoryNameResponseModel,
} from '../../../core/models/inventory/inventory-model';

@Component({
	selector: 'app-item-category',
	imports: [FormInput, Table],
	templateUrl: './item-category.html',
	styleUrl: './item-category.scss',
})
export class ItemCategory {
	// ==================== Inputs ====================
	@Input() showFilter: boolean = false;

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;
	searchTermSubscription: Subscription;

	// ==================== Table State ====================
	searchTerm: FormControl = new FormControl('');
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('DisplayOrder');
	isOrderDesc: WritableSignal<boolean> = signal(false);
	data: WritableSignal<GetInventoryCategoryNameResponseModel[]> = signal([]);
	headers: TableHeader[] = [
		{
			label: 'Category Name',
			key: 'name',
			type: TableColumnType.default,
			sortProperty: 'Name',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Display Order',
			key: 'displayOrder',
			type: TableColumnType.default,
			sortProperty: 'DisplayOrder',
			sortable: true,
			sortOrder: SortOrder.asc,
		},
	];
	actions: TableActionModel[] = [
		{
			label: 'Edit',
			icon: '',
			onClick: this.editCategory.bind(this),
		},
		{
			label: 'Delete',
			icon: '',
			onClick: this.deleteCategory.bind(this),
			isDeleteAction: true,
		},
	];

	// ==================== Reassigned Variables ====================
	FormInputType = FormInputType;

	constructor(
		private popupService: PopupService,
		private inventoryService: InventoryService,
		private errorService: ErrorService,
		@Inject(PLATFORM_ID) private platform: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		if (isPlatformBrowser(this.platform)) {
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

		const model: ListingRequestModel = {
			keywords: this.searchTerm.value,
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
		};

		this.dataSubscription = this.inventoryService.getInventoryCategories(model).subscribe({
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
		const model: GetInventoryCategoryListingRequestModel = {
			keywords: this.searchTerm.value,
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
		};

		this.inventoryService.exportInventoryCategories(model).subscribe({
			next: (response) => {
				const blob = new Blob([response], {
					type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				});
				const url = window.URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = 'inventory-categories.xlsx';
				a.click();
				window.URL.revokeObjectURL(url);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	downloadTemplate() {
		this.inventoryService.downloadCategoryTemplate().subscribe({
			next: (response) => {
				const blob = new Blob([response], {
					type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				});
				const url = window.URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = 'inventory-category-template.xlsx';
				a.click();
				window.URL.revokeObjectURL(url);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	importFromExcel(file: File) {
		this.inventoryService.batchUploadInventoryCategories(file).subscribe({
			next: (response) => {
				this.popupService.openLoading();

				this.fetchData();

				if (response.errorCount > 0) {
					const error = response.errors[0];
					this.errorService.showError({
						message: `Batch upload completed with errors. First error: Field: ${error.field} - Row ${error.row} - ${error.message}`,
					});
				}

				this.popupService.open({
					title: 'Import Successful',
					message: `<div>Imported ${response.successCount} categories.</div>
					<div>Updated ${response.editedCount} categories.</div>`,
				});
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Popup Handlers ====================
	editCategory(category: GetInventoryCategoryNameResponseModel) {
		const popup = this.popupService.openCustom(EditCategory);
		popup.componentInstance.categoryId = category.id;
		popup.result.then((result: any) => {
			if (result === 'delete') {
				this.deleteCategory(category);
			} else if (result) {
				this.fetchData();
			}
		});
	}

	deleteCategory(category: GetInventoryCategoryNameResponseModel) {
		const popup = this.popupService.openCustom(DeleteCategory);
		popup.componentInstance.categoryId = category.id;
		popup.result.then((result: any) => {
			if (result) {
				this.fetchData();
			}
		});
	}
}
