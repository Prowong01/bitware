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
import { InvoiceStatusDescription } from '../../../core/models/payment/enum';
import { TableActionModel, TableHeader } from '../../../core/models/ui/table';
import { FormInputType, SortOrder, TableColumnType } from '../../../core/models/ui/enum';
import { ErrorService } from '../../../core/services/error.service';
import { Subscription } from 'rxjs';
import { ProjectService } from '../../../core/services/api/project.service';
import {
	GetVarianceOrdersRequestModel,
	VarianceOrderListingResponseModel,
} from '../../../core/models/project/project-model';
import {
	VarianceStatus,
	VarianceStatusColorMapping,
	VarianceStatusDescription,
} from '../../../core/models/project/enum';
import { Router } from '@angular/router';

@Component({
	selector: 'app-payment-details-variance-orders',
	imports: [FormInput, DateRangePicker, DropdownMenu, Button, Table],
	templateUrl: './payment-details-variance-orders.html',
	styleUrl: './payment-details-variance-orders.scss',
})
export class PaymentDetailsVarianceOrders {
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
	data: WritableSignal<VarianceOrderListingResponseModel[]> = signal([]);
	startDate: WritableSignal<Date | null> = signal(null);
	endDate: WritableSignal<Date | null> = signal(null);
	selectedStatus: WritableSignal<VarianceStatus | null> = signal(null);

	// ==================== Table State ====================
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('VarianceCode');
	isOrderDesc: WritableSignal<boolean> = signal(false);
	headers: TableHeader[] = [
		{
			label: 'Variance Code',
			key: 'varianceCode',
			type: TableColumnType.default,
			sortProperty: 'VarianceCode',
			sortable: true,
			sortOrder: SortOrder.asc,
		},
		{
			label: 'Client',
			key: 'clientName',
			type: TableColumnType.default,
			sortProperty: 'Project.ClientName',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Person In Charge',
			key: 'personInCharge',
			type: TableColumnType.default,
			sortable: false,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Created Date',
			key: 'createdAt',
			type: TableColumnType.date,
			sortProperty: 'CreatedAt',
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
			enumDescription: VarianceStatusDescription,
			tags: VarianceStatusColorMapping,
		},
	];

	actions: TableActionModel[] = [];

	onTableRowClick = (item: VarianceOrderListingResponseModel) => {};

	// ==================== Dropdowns ====================
	invoiceStatusesDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal(
		Object.entries(InvoiceStatusDescription).map(([key, value]) => ({ label: value, value: key }))
	);

	// ==================== Reassigned Variables ====================
	FormInputType = FormInputType;

	constructor(
		private errorService: ErrorService,
		private projectService: ProjectService,
		private router: Router,
		@Inject(PLATFORM_ID) private platform: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.onTableRowClick = (item: VarianceOrderListingResponseModel) => {
			if (item.status === VarianceStatus.Draft) {
				this.router.navigate([`payments/${this.projectId}/add-variance-order/${item.id}`]);
			} else {
				this.router.navigate([`payments/${this.projectId}/variance-orders/${item.id}`]);
			}
		};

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

		const model: GetVarianceOrdersRequestModel = {
			status: this.selectedStatus() ?? null,
			keywords: this.searchTerm.value,
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
		};

		this.dataSubscription = this.projectService
			.getAllVarianceOrders(this.projectId, model)
			.subscribe({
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

	onStatusSelected(status: VarianceStatus) {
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
