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
import { DateRangePicker } from '../../../shared/components/forms/date-range-picker/date-range-picker';
import { DropdownMenu } from '../../../shared/components/forms/dropdown-menu/dropdown-menu';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { Table } from '../../../shared/components/data-display/table/table';
import { FormControl } from '@angular/forms';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { TableActionModel, TableHeader } from '../../../core/models/ui/table';
import { FormInputType, SortOrder, TableColumnType } from '../../../core/models/ui/enum';
import { ErrorService } from '../../../core/services/error.service';
import { ProjectService } from '../../../core/services/api/project.service';
import { Subscription } from 'rxjs';
import {
	GetQuotationListingResponseModel,
	GetQuotationsListingRequestModel,
} from '../../../core/models/project/project-model';
import {
	QuotationStatus,
	QuotationStatusColorMapping,
	QuotationStatusDescription,
} from '../../../core/models/project/enum';
import { Router } from '@angular/router';

@Component({
	selector: 'app-payment-details-quotation',
	imports: [FormInput, DateRangePicker, DropdownMenu, Button, Table],
	templateUrl: './payment-details-quotation.html',
	styleUrl: './payment-details-quotation.scss',
})
export class PaymentDetailsQuotation {
	// ==================== Inputs ====================
	@Input() projectId: string | null = null;
	@Input() showFilter: boolean = true;

	// ==================== ViewChild ====================
	@ViewChild('rangeDatepicker') rangeDatepicker: DateRangePicker;
	@ViewChild('statusDropdown') statusDropdown: DropdownMenu;

	// ==================== Form ====================
	searchTerm: FormControl = new FormControl('');

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;
	searchTermSubscription: Subscription;

	// ==================== Data & State ====================
	data: WritableSignal<GetQuotationListingResponseModel[]> = signal([]);
	startDate: WritableSignal<Date | null> = signal(null);
	endDate: WritableSignal<Date | null> = signal(null);
	selectedStatus: WritableSignal<QuotationStatus | null> = signal(null);

	// ==================== Table State ====================
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('QuotationCode');
	isOrderDesc: WritableSignal<boolean> = signal(false);
	headers: TableHeader[] = [
		{
			label: 'Quotation No',
			key: 'quotationCode',
			type: TableColumnType.default,
			sortProperty: 'QuotationCode',
			sortable: true,
			sortOrder: SortOrder.asc,
		},
		{
			label: 'Amount (MYR)',
			key: 'totalAmount',
			type: TableColumnType.currency,
			sortProperty: 'TotalAmount',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Created By',
			key: 'createdByName',
			type: TableColumnType.default,
			sortable: false,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Last Updated',
			key: 'modifiedAt',
			key2: 'createdAt',
			type: TableColumnType.date,
			sortProperty: 'ModifiedAt',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Status',
			key: 'status',
			type: TableColumnType.enumTag,
			sortProperty: 'Status',
			sortable: true,
			sortOrder: SortOrder.none,
			enumDescription: QuotationStatusDescription,
			tags: QuotationStatusColorMapping,
		},
	];

	actions: TableActionModel[] = [
		// { label: 'Void', icon: '', onClick: this.voidPayment.bind(this), isDeleteAction: true },
	];

	onTableRowClick = (item: GetQuotationListingResponseModel) => {
		this.router.navigate([`leads-quotations/${item.leadId}/add-quotation/${item.id}`]);
	};

	// ==================== Dropdowns ====================
	quotationStatusesDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal(
		Object.entries(QuotationStatusDescription).map(([key, value]) => ({ label: value, value: key }))
	);

	// =================== Reassigned Variables ====================
	FormInputType = FormInputType;

	constructor(
		private errorService: ErrorService,
		private projectService: ProjectService,
		private router: Router
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.searchTermSubscription = this.searchTerm.valueChanges.subscribe(() => {
			this.currentPage.set(1);
			this.fetchData();
		});
	}

	ngOnDestroy() {
		this.dataSubscription?.unsubscribe();
		this.searchTermSubscription?.unsubscribe();
	}

	ngOnChanges() {
		this.fetchData();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		if (!this.projectId) return;

		this.dataSubscription?.unsubscribe();

		const model: GetQuotationsListingRequestModel = {
			projectId: this.projectId,
			leadId: null,
			createdFrom: this.startDate() ?? null,
			createdTo: this.endDate() ?? null,
			status: this.selectedStatus() ?? null,
			keywords: this.searchTerm.value,
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
		};

		this.dataSubscription = this.projectService.getQuotations(model).subscribe({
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
	onDateRangeSelect(event: any) {
		this.startDate.set(event.fromDate);
		this.endDate.set(event.toDate);
		this.currentPage.set(1);
		this.fetchData();
	}

	onStatusSelected(status: QuotationStatus) {
		this.selectedStatus.set(status);
		this.currentPage.set(1);
		this.fetchData();
	}

	clearFilters() {
		this.searchTerm.setValue('');
		this.startDate.set(null);
		this.endDate.set(null);
		this.selectedStatus.set(null);
		this.statusDropdown.clearSelection();
		this.rangeDatepicker.clearDate();
		this.currentPage.set(1);
		this.fetchData();
	}

	// voidPayment(item: any) {
	// 	const popup = this.popupService.openCustom(VoidPayment);
	// 	popup.componentInstance.paymentId = item.id;
	// 	popup.result.then((result) => {
	// 		if (result === 'success') {
	// 			this.fetchData();
	// 		}
	// 	});
	// }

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
}
