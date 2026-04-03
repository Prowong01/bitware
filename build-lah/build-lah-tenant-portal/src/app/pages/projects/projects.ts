import { Component, signal, ViewChild, WritableSignal } from '@angular/core';
import { CommunicationService } from '../../core/services/communication.service';
import { TaskBoard } from './task-board/task-board';
import { ProjectService } from '../../core/services/api/project.service';
import { ErrorService } from '../../core/services/error.service';
import {
	ProjectListingRequestModel,
	ProjectListingResponseModel,
} from '../../core/models/project/project-model';
import {
	ProjectStatus,
	ProjectStatusColorMapping,
	ProjectStatusDescription,
} from '../../core/models/project/enum';
import { FormControl } from '@angular/forms';
import { DropdownMenuOption } from '../../core/models/ui/dropdown-menu';
import { FormInput } from '../../shared/components/forms/form-input/form-input';
import { DropdownMenu } from '../../shared/components/forms/dropdown-menu/dropdown-menu';
import { FormInputType, SortOrder, TableColumnType } from '../../core/models/ui/enum';
import { DateRangePicker } from '../../shared/components/forms/date-range-picker/date-range-picker';
import { Button } from '../../shared/components/ui-elements/button/button';
import { TableActionModel, TableHeader } from '../../core/models/ui/table';
import { Table } from '../../shared/components/data-display/table/table';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
	selector: 'app-projects',
	imports: [FormInput, DropdownMenu, DateRangePicker, Button, Table],
	templateUrl: './projects.html',
	styleUrl: './projects.scss',
})
export class Projects {
	@ViewChild('projectStatusDropdown') projectStatusDropdown: DropdownMenu;
	@ViewChild('rangePicker') rangePicker: DateRangePicker;

	protected title = 'Projects';
	dataSubscription: Subscription;
	searchTermSubscription: Subscription;
	minContractValueSubscription: Subscription;
	maxContractValueSubscription: Subscription;
	isLg = signal(false);
	showFilter: WritableSignal<boolean> = signal(false);
	searchTerm: FormControl = new FormControl('');
	selectedProjectStatus: WritableSignal<ProjectStatus | null> = signal(null);
	selectedStartDate: WritableSignal<Date | null> = signal(null);
	selectedEndDate: WritableSignal<Date | null> = signal(null);
	contractMinValue: FormControl<number | null> = new FormControl(null);
	contractMaxValue: FormControl<number | null> = new FormControl(null);
	data: WritableSignal<ProjectListingResponseModel[]> = signal([]);
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('CreatedAt');
	isOrderDesc: WritableSignal<boolean> = signal(true);
	projectStatusDropdownOptions: DropdownMenuOption[] = Object.entries(ProjectStatusDescription).map(
		([key, value]) => ({
			label: value,
			value: Number(key),
		})
	);
	headers: TableHeader[] = [
		{
			label: 'Project Code',
			key: 'projectCode',
			type: TableColumnType.default,
			sortProperty: 'ProjectCode',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Project Name',
			key: 'projectName',
			type: TableColumnType.default,
			sortProperty: 'ProjectName',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Client',
			key: 'clientName',
			type: TableColumnType.default,
			sortProperty: 'ClientName',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Progress Status',
			key: null,
			key2: 'projectProgress',
			type: TableColumnType.progress,
			sortProperty: 'ProjectProgress',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Contract Value',
			key: 'amount',
			type: TableColumnType.currency,
			sortProperty: 'Amount',
			sortable: true,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Project Status',
			key: 'projectStatus',
			type: TableColumnType.enumTag,
			sortProperty: 'Status',
			sortable: true,
			sortOrder: SortOrder.none,
			enumDescription: ProjectStatusDescription,
			tags: ProjectStatusColorMapping,
		},
		{
			label: 'Project Closed Date',
			key: 'projectCloseDate',
			type: TableColumnType.date,
			sortProperty: 'CreatedAt',
			sortable: true,
			sortOrder: SortOrder.desc,
		},
	];

	actions: TableActionModel[] = [
		{
			label: (item: ProjectListingResponseModel) =>
				item.isFavourite ? 'Mark as Inactive' : 'Mark as Active',
			icon: '',
			onClick: this.onActiveChange.bind(this),
		},
	];

	onTableRowClick = (item: ProjectListingResponseModel) => {
		this.router.navigate([`/projects/${item.id}`]);
	};

	FormInputType = FormInputType;

	constructor(
		private communicationService: CommunicationService,
		private projectService: ProjectService,
		private errorService: ErrorService,
		private router: Router
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);
		this.fetchData();

		this.searchTermSubscription = this.searchTerm.valueChanges.subscribe(() => {
			this.currentPage.set(1);
			this.fetchData();
		});

		this.minContractValueSubscription = this.contractMinValue.valueChanges.subscribe(() => {
			this.currentPage.set(1);
			this.fetchData();
		});

		this.maxContractValueSubscription = this.contractMaxValue.valueChanges.subscribe(() => {
			this.currentPage.set(1);
			this.fetchData();
		});
	}

	ngOnDestroy() {
		this.searchTermSubscription?.unsubscribe();
		this.minContractValueSubscription?.unsubscribe();
		this.maxContractValueSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	fetchData() {
		this.dataSubscription?.unsubscribe();

		const model: ProjectListingRequestModel = {
			projectStatus: this.selectedProjectStatus(),
			projectCloseStartDate: this.selectedStartDate(),
			projectCloseEndDate: this.selectedEndDate(),
			contractStartValue: this.contractMinValue.value,
			contractEndValue: this.contractMaxValue.value,
			keywords: this.searchTerm.value,
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
		};

		this.dataSubscription = this.projectService.getProjectListing(model).subscribe({
			next: (result) => {
				this.data.set(result.data);
				this.totalItems.set(result.totalCount);
				this.currentPage.set(result.pageIndex);
				this.itemsPerPage.set(result.take);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	toggleFilter() {
		this.showFilter.set(!this.showFilter());
	}

	clearFilters() {
		this.searchTerm.setValue('');
		this.projectStatusDropdown.clearSelection();
		this.contractMinValue.setValue(null);
		this.contractMaxValue.setValue(null);
		this.selectedStartDate.set(null);
		this.selectedEndDate.set(null);
		this.rangePicker.clearDate();
		this.currentPage.set(1);
		this.fetchData();
	}

	onProjectStatusSelected(selectedProjectStatus: ProjectStatus | null) {
		this.selectedProjectStatus.set(selectedProjectStatus);
		this.currentPage.set(1);
		this.fetchData();
	}

	onSelectDate(event: any) {
		this.selectedStartDate.set(event.fromDate);
		this.selectedEndDate.set(event.toDate);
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

	onPinChange(item: ProjectListingResponseModel) {
		this.projectService.toggleProjectPin(item.id).subscribe({
			next: (result) => {
				this.fetchData();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	onActiveChange(item: ProjectListingResponseModel) {
		this.projectService.toggleProjectActive(item.id).subscribe({
			next: () => {
				this.fetchData();
				this.communicationService.notifyActiveProjectsChanged();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}
}
