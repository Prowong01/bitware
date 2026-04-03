import { Component, Inject, PLATFORM_ID, signal, ViewChild, WritableSignal } from '@angular/core';
import { CommunicationService } from '../../core/services/communication.service';
import { Button } from '../../shared/components/ui-elements/button/button';
import { FormInput } from '../../shared/components/forms/form-input/form-input';
import { FormControl } from '@angular/forms';
import { Subscription } from 'rxjs';
import { PopupService } from '../../shared/services/popup.service';
import { AddVendor } from './add-vendor/add-vendor';
import {
	GetVendorSupplierListingRequestModel,
	GetVendorSupplierListingResponseModel,
} from '../../core/models/vendor-supplier/vendor-supplier-model';
import { DropdownMenuOption } from '../../core/models/ui/dropdown-menu';
import { VendorSupplierService } from '../../core/services/api/vendor-supplier.service';
import { TableActionModel, TableHeader, TableTagModel } from '../../core/models/ui/table';
import { DropdownMenu } from '../../shared/components/forms/dropdown-menu/dropdown-menu';
import { Table } from '../../shared/components/data-display/table/table';
import { InventoryService } from '../../core/services/api/inventory.service';
import { ErrorService } from '../../core/services/error.service';
import { FormInputType, SortOrder, TableColumnType, TagColor } from '../../core/models/ui/enum';
import { DeleteVendor } from './delete-vendor/delete-vendor';
import { EditVendor } from './edit-vendor/edit-vendor';
import { isPlatformBrowser } from '@angular/common';
import { AddCatalogue } from './add-catalogue/add-catalogue';
import { Router } from '@angular/router';

@Component({
	selector: 'app-vendor',
	imports: [Button, FormInput, DropdownMenu, Table],
	templateUrl: './vendor.html',
	styleUrl: './vendor.scss',
})
export class Vendor {
	// ==================== ViewChild ====================
	@ViewChild('categoryDropdown') categoryDropdown: DropdownMenu;

	// ==================== UI State ====================
	protected title = 'Vendor';
	showFilter = false;
	isLg = signal(false);

	// ==================== Form ====================
	searchTerm: FormControl = new FormControl('');

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;
	searchTermSubscription: Subscription;

	// ==================== Data & State ====================
	selectedCategory: WritableSignal<string> = signal('');
	data: WritableSignal<GetVendorSupplierListingResponseModel[]> = signal([]);
	categoriesDropdownOptions: DropdownMenuOption[] = [];
	categoriesColor: TableTagModel[] = [];

	// ==================== Table State ====================
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('ContactPerson');
	isOrderDesc: WritableSignal<boolean> = signal(false);

	onTableRowClick = (item: GetVendorSupplierListingResponseModel) => {
		this.router.navigate([`vendors/${item.id}`]);
	};

	headers: TableHeader[] = [
		{
			label: 'Vendor',
			key: 'contactPerson',
			type: TableColumnType.default,
			sortProperty: 'ContactPerson',
			sortable: true,
			sortOrder: SortOrder.asc,
		},
		{
			label: 'Contact Number',
			key: 'phoneNumber',
			type: TableColumnType.default,
			sortProperty: 'PhoneNumber',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Company Name',
			key: 'companyName',
			type: TableColumnType.default,
			sortProperty: 'CompanyName',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Categories',
			key: 'categories',
			type: TableColumnType.multiTag,
			sortable: false,
			sortOrder: SortOrder.none,
		},
	];

	actions: TableActionModel[] = [
		{ label: 'Edit', icon: '', onClick: this.editVendor.bind(this) },
		{ label: 'Delete', icon: '', onClick: this.deleteVendor.bind(this), isDeleteAction: true },
	];

	// ==================== Reassigned Variables ====================
	FormInputType = FormInputType;

	// ==================== Lifecycle ====================
	constructor(
		private communicationService: CommunicationService,
		private popupService: PopupService,
		private vendorService: VendorSupplierService,
		private inventoryService: InventoryService,
		private errorService: ErrorService,
		private router: Router,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.searchTermSubscription = this.searchTerm.valueChanges.subscribe(() => {
			this.fetchData();
		});

		if (isPlatformBrowser(this.platformId)) {
			this.getCategoriesDropdownOptions();
			this.fetchData();
		}
	}

	ngOnDestroy() {
		this.searchTermSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.dataSubscription?.unsubscribe();

		const model: GetVendorSupplierListingRequestModel = {
			keywords: this.searchTerm.value || '',
			categoryIds: this.selectedCategory() ? [this.selectedCategory()] : null,
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
		};

		this.dataSubscription = this.vendorService.getVendorsSuppliers(model).subscribe({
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

	getCategoriesDropdownOptions() {
		this.inventoryService.getAllInventoryCategories().subscribe({
			next: (result) => {
				this.categoriesDropdownOptions = result.map((category) => ({
					label: category.name,
					value: category.id,
				}));

				const tagColorValues = Object.values(TagColor).filter(
					(v) => typeof v === 'string'
				) as unknown as TagColor[];
				this.categoriesColor = result.map((category, index) => ({
					label: category.name,
					color: tagColorValues[index % tagColorValues.length],
				}));

				this.headers.find((header) => header.key === 'categories').tags = this.categoriesColor;
			},
			error: (err) => {
				this.errorService.showError(err);
			},
		});
	}

	// ==================== Action Handlers ====================
	onCategorySelected(category: string | null) {
		this.selectedCategory.set(category);
		this.currentPage.set(1);
		this.fetchData();
	}

	toggleFilter() {
		this.showFilter = !this.showFilter;
	}

	clearFilters() {
		this.searchTerm.setValue('');
		this.selectedCategory.set(null);
		this.categoryDropdown.clearSelection();
		this.currentPage.set(1);
		this.fetchData();
	}

	export() {
		const model: GetVendorSupplierListingRequestModel = {
			keywords: this.searchTerm.value || '',
			categoryIds: this.selectedCategory() ? [this.selectedCategory()] : null,
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
		};

		this.vendorService.exportVendorsSuppliers(model).subscribe({
			next: (response) => {
				const blob = new Blob([response], { type: 'application/vnd.ms-excel' });
				const url = window.URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = 'vendors_suppliers.xlsx';
				a.click();
				window.URL.revokeObjectURL(url);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	openCreatePopup() {
		const popup = this.popupService.openCustom(AddVendor);
		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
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

	editVendor(item: GetVendorSupplierListingResponseModel) {
		const popup = this.popupService.openCustom(EditVendor);
		popup.componentInstance.vendorId = item.id;
		popup.componentInstance.categoriesDropdownOptions = this.categoriesDropdownOptions;
		popup.result.then((result) => {
			if (result === 'delete') {
				this.deleteVendor(item);
			} else if (result) {
				this.fetchData();
			}
		});
	}

	deleteVendor(item: GetVendorSupplierListingResponseModel) {
		const popup = this.popupService.openCustom(DeleteVendor);
		popup.componentInstance.vendorId = item.id;
		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	// ==================== UI Helpers ====================
	processData(data: GetVendorSupplierListingResponseModel[]) {
		return data.map((item) => ({
			...item,
			categories: item.categories.map((cat) => cat.name),
		}));
	}
}
