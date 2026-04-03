import {
	Component,
	Inject,
	Input,
	PLATFORM_ID,
	signal,
	ViewChild,
	WritableSignal,
} from '@angular/core';
import { LeadService } from '../../../core/services/api/lead.service';
import { ErrorService } from '../../../core/services/error.service';
import { PopupService } from '../../../shared/services/popup.service';
import {
	GetLeadActivityListingRequestModel,
	GetLeadActivityListingResponseModel,
	LeadActivityListingModel,
} from '../../../core/models/lead/lead-model';
import {
	ActivityStatus,
	ActivityStatusColorMapping,
	ActivityStatusDescription,
} from '../../../core/models/lead/enum';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { FormControl } from '@angular/forms';
import { Subscription } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { DropdownMenu } from '../../../shared/components/forms/dropdown-menu/dropdown-menu';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { Datepicker } from '../../../shared/components/forms/datepicker/datepicker';
import { TableActionModel, TableHeader, TableTagModel } from '../../../core/models/ui/table';
import { FormInputType, SortOrder, TableColumnType, TagColor } from '../../../core/models/ui/enum';
import { Table } from '../../../shared/components/data-display/table/table';
import { EditLeadActivity } from '../edit-lead-activity/edit-lead-activity';
import { DeleteLeadActivity } from '../delete-lead-activity/delete-lead-activity';
import { OffcanvasService } from '../../../shared/services/offcanvas.service';
import { LeadActivityDetails } from '../lead-activity-details/lead-activity-details';

@Component({
	selector: 'app-lead-activity',
	imports: [FormInput, Button, DropdownMenu, Table],
	templateUrl: './lead-activity.html',
	styleUrl: './lead-activity.scss',
})
export class LeadActivity {
	// ==================== ViewChild ====================
	@ViewChild('startDatePicker') startDatepicker: Datepicker;
	@ViewChild('endDatePicker') endDatepicker: Datepicker;
	@ViewChild('typeDropdown') typeDropdown: DropdownMenu;
	@ViewChild('statusDropdown') statusDropdown: DropdownMenu;

	// ==================== Inputs ====================
	@Input() leadId: string;
	@Input() showFilter: boolean = false;

	// ==================== Subscriptions ====================
	searchTermSubscription: Subscription;
	dataSubscription: Subscription;

	// ==================== Table State ====================
	searchTerm: FormControl<string> = new FormControl('');
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('CreatedAt');
	isOrderDesc: WritableSignal<boolean> = signal(true);
	selectedStatus: WritableSignal<ActivityStatus | null> = signal(null);
	startDate: WritableSignal<Date | null> = signal(null);
	endDate: WritableSignal<Date | null> = signal(null);
	data: WritableSignal<LeadActivityListingModel[]> = signal([]);
	headers: TableHeader[] = [
		{
			label: 'Date',
			key: 'date',
			type: TableColumnType.date,
			sortProperty: 'CreatedAt',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Name',
			key: 'activityName',
			type: TableColumnType.default,
			sortProperty: 'ActivityName',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Attendees',
			key: 'attendees',
			type: TableColumnType.default,
			sortable: false,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Status',
			key: 'status',
			type: TableColumnType.enumTag,
			sortProperty: 'Status',
			sortable: true,
			sortOrder: SortOrder.none,
			enumDescription: ActivityStatusDescription,
			tags: ActivityStatusColorMapping,
		},
	];

	actions: TableActionModel[] = [
		{ label: 'Edit', icon: '', onClick: this.editLeadActivity.bind(this) },
		{
			label: 'Delete',
			icon: '',
			onClick: this.deleteLeadActivity.bind(this),
			isDeleteAction: true,
		},
	];

	// ==================== Dropdowns ====================
	statusDropdownOptions: DropdownMenuOption[] = Object.entries(ActivityStatusDescription).map(
		([value, label]) => ({
			label,
			value,
		})
	);

	// ==================== Reassigned Variables ====================
	FormInputType = FormInputType;

	constructor(
		private leadService: LeadService,
		private errorService: ErrorService,
		private popupService: PopupService,
		private offcanvasService: OffcanvasService,
		@Inject(PLATFORM_ID) private platform: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		if (isPlatformBrowser(this.platform)) {
			this.fetchData();

			this.searchTermSubscription = this.searchTerm.valueChanges.subscribe(() => {
				this.currentPage.set(1);
				this.fetchData();
			});
		}
	}

	ngOnChanges() {
		this.fetchData();
	}

	ngOnDestroy() {
		this.searchTermSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		if (!this.leadId) return;

		this.dataSubscription?.unsubscribe();

		const model: GetLeadActivityListingRequestModel = {
			leadId: this.leadId,
			statuses: this.selectedStatus() ? [this.selectedStatus()] : null,
			fromDate: this.startDate(),
			toDate: this.endDate(),
			keywords: this.searchTerm.value,
			currentPage: this.currentPage(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
		};

		this.dataSubscription = this.leadService.getLeadActivitiesByLeadId(model).subscribe({
			next: (response) => {
				this.data.set(
					response.data.map((item) => ({
						id: item.id,
						date: new Date(item.date),
						activityName: item.activityName,
						status: item.status,
						attendees: item.attendees.map((a) => a.fullName).join(', '),
					}))
				);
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
		this.typeDropdown.clearSelection();
		this.selectedStatus.set(null);
		this.statusDropdown.clearSelection();
		this.startDate.set(null);
		this.startDatepicker.clearDate();
		this.endDate.set(null);
		this.endDatepicker.clearDate();
		this.currentPage.set(1);
		this.fetchData();
	}

	onTableRowClick(item: GetLeadActivityListingResponseModel) {
		const offcanvas = this.offcanvasService.open(LeadActivityDetails);
		offcanvas.componentInstance.leadActivityId = item.id;

		offcanvas.result.then((result: any) => {
			this.fetchData();
		});
	}

	onStatusSelected(status: ActivityStatus | null) {
		this.selectedStatus.set(status);
		this.currentPage.set(1);
		this.fetchData();
	}

	onStartDateSelected(date: Date | null) {
		this.startDate.set(date);
		this.currentPage.set(1);
		this.fetchData();
	}

	onEndDateSelected(date: Date | null) {
		this.endDate.set(date);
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

	// ==================== Popup Handlers ====================
	editLeadActivity(item: GetLeadActivityListingResponseModel) {
		const popup = this.popupService.openCustom(EditLeadActivity);
		popup.componentInstance.leadActivityId = item.id;
		popup.result.then((result: any) => {
			if (result === 'delete') {
				this.deleteLeadActivity(item);
			} else if (result) {
				this.fetchData();
			}
		});
	}

	deleteLeadActivity(item: GetLeadActivityListingResponseModel) {
		const popup = this.popupService.openCustom(DeleteLeadActivity);
		popup.componentInstance.leadActivityId = item.id;
		popup.result.then((result: any) => {
			if (result) {
				this.fetchData();
			}
		});
	}
}
