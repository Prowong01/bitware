import { Component, signal, ViewChild, WritableSignal } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { Table } from '../../../shared/components/data-display/table/table';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DateRangePicker } from '../../../shared/components/forms/date-range-picker/date-range-picker';
import { DropdownMenu } from '../../../shared/components/forms/dropdown-menu/dropdown-menu';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { SortOrder, TableColumnType } from '../../../core/models/ui/enum';
import { TableActionModel, TableHeader } from '../../../core/models/ui/table';
import {
	ProjectConstructionProgressListingRequestModel,
	ProjectConstructionProgressListingResponseModel,
	ProjectDetailResponseModel,
} from '../../../core/models/project/project-model';
import {
	FormStatus,
	FormStatusColorMapping,
	FormStatusDescription,
	ProjectFormType,
	ProjectFormTypeDescription,
} from '../../../core/models/project/enum';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { PopupService } from '../../../shared/services/popup.service';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';

@Component({
	selector: 'app-construction-progress',
	imports: [Breadcrumb, DateRangePicker, DropdownMenu, Button, Table, NgbDropdownModule],
	templateUrl: './construction-progress.html',
	styleUrl: './construction-progress.scss',
})
export class ConstructionProgress {
	@ViewChild('rangePicker') rangePicker: DateRangePicker;
	@ViewChild('typeDropdown') typeDropdown: DropdownMenu;
	@ViewChild('statusDropdown') statusDropdown: DropdownMenu;

	projectId: WritableSignal<string | null> = signal(null);
	showFilter: WritableSignal<boolean> = signal(false);
	selectedStartDate: WritableSignal<Date | null> = signal(null);
	selectedEndDate: WritableSignal<Date | null> = signal(null);
	selectedType: WritableSignal<ProjectFormType | null> = signal(null);
	selectedStatus: WritableSignal<FormStatus | null> = signal(null);
	data: WritableSignal<ProjectConstructionProgressListingResponseModel[]> = signal([]);
	project: WritableSignal<ProjectDetailResponseModel | null> = signal(null);
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('CreatedAt');
	isOrderDesc: WritableSignal<boolean> = signal(true);
	breadcrumbItems: WritableSignal<BreadcrumbItemModel[]> = signal([]);
	typeDropdownOptions: DropdownMenuOption[] = Object.entries(ProjectFormTypeDescription).map(
		([key, value]) => ({
			label: value,
			value: Number(key),
		})
	);
	statusDropdownOptions: DropdownMenuOption[] = Object.entries(FormStatusDescription).map(
		([key, value]) => ({
			label: value,
			value: Number(key),
		})
	);
	createFormOptions = [
		{ label: ProjectFormTypeDescription[ProjectFormType.WarrantyForm], type: ProjectFormType.WarrantyForm },
		{ label: ProjectFormTypeDescription[ProjectFormType.HandoverForm], type: ProjectFormType.HandoverForm },
		{ label: ProjectFormTypeDescription[ProjectFormType.SiteUpdateForm], type: ProjectFormType.SiteUpdateForm },
		{
			label: ProjectFormTypeDescription[ProjectFormType.DefectChecklistForm],
			type: ProjectFormType.DefectChecklistForm,
		},
	];
	headers: TableHeader[] = [
		{
			label: 'Type',
			key: 'type',
			type: TableColumnType.enumTag,
			sortProperty: 'Type',
			sortable: false,
			sortOrder: SortOrder.none,
			enumDescription: ProjectFormTypeDescription,
		},
		{
			label: 'Status',
			key: 'status',
			type: TableColumnType.enumTag,
			sortProperty: 'Status',
			sortable: false,
			sortOrder: SortOrder.none,
			enumDescription: FormStatusDescription,
			tags: FormStatusColorMapping,
		},
		{
			label: 'Date',
			key: 'createdAt',
			type: TableColumnType.date,
			sortProperty: 'CreatedAt',
			sortable: true,
			sortOrder: SortOrder.desc,
		},
		{
			label: 'Document',
			key: 'documentFileName',
			type: TableColumnType.default,
			sortable: false,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Created By',
			key: 'createdByName',
			type: TableColumnType.default,
			sortable: false,
			sortOrder: SortOrder.none,
		},
	];
	actions: TableActionModel[] = [
		{
			label: 'Download',
			icon: '',
			onClick: this.onDownload.bind(this),
			isVisible: (item: ProjectConstructionProgressListingResponseModel) =>
				item.status !== FormStatus.Draft,
		},
		{
			label: 'Edit',
			icon: '',
			onClick: this.onEdit.bind(this),
			isVisible: (item: ProjectConstructionProgressListingResponseModel) =>
				item.type === ProjectFormType.DefectChecklistForm,
		},
		{ label: 'Delete', icon: '', onClick: this.onDelete.bind(this), isDeleteAction: true },
	];
	routerSubscription: Subscription;
	dataSubscription: Subscription;
	projectSubscription: Subscription;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private projectService: ProjectService,
		private errorService: ErrorService,
		private popupService: PopupService
	) {}

	ngOnInit() {
		this.routerSubscription = this.route.paramMap.subscribe((params) => {
			const id = params.get('id');
			this.projectId.set(id);

			this.fetchData();
		});
	}

	ngOnDestroy() {
		this.routerSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
		this.projectSubscription?.unsubscribe();
	}

	fetchData() {
		const projectId = this.projectId();
		if (!projectId) return;

		this.dataSubscription?.unsubscribe();
		this.projectSubscription?.unsubscribe();
		this.projectSubscription = this.projectService.getProjectById(projectId).subscribe({
			next: (result) => {
				this.project.set(result);
				this.setupBreadcrumbs();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});

		const isDraft =
			this.selectedStatus() === null
				? null
				: this.selectedStatus() === FormStatus.Draft;
		const model: ProjectConstructionProgressListingRequestModel = {
			projectId,
			dateFrom: this.selectedStartDate(),
			dateTo: this.selectedEndDate(),
			isDraft,
			formType: this.selectedType(),
			skip: (this.currentPage() - 1) * this.itemsPerPage(),
			take: this.itemsPerPage(),
			currentPage: this.currentPage(),
			orderBy: this.sortBy(),
			isOrderByDesc: this.isOrderDesc(),
		};

		this.dataSubscription = this.projectService.getProjectConstructionProgresses(model).subscribe({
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

	isCreateFormDisabled(type: ProjectFormType): boolean {
		const project = this.project();
		if (!project) return true;

		switch (type) {
			case ProjectFormType.WarrantyForm:
				return !project.canAddWarrantyForm;
			case ProjectFormType.HandoverForm:
				return !project.canAddHandoverForm;
			case ProjectFormType.SiteUpdateForm:
				return !project.canAddSiteUpdateForm;
			case ProjectFormType.DefectChecklistForm:
				return !project.canAddDefectChecklistForm;
			default:
				return true;
		}
	}

	toggleFilter() {
		this.showFilter.set(!this.showFilter());
	}

	clearFilters() {
		this.selectedStartDate.set(null);
		this.selectedEndDate.set(null);
		this.selectedType.set(null);
		this.selectedStatus.set(null);
		this.rangePicker?.clearDate();
		this.typeDropdown?.clearSelection();
		this.statusDropdown?.clearSelection();
		this.currentPage.set(1);
		this.fetchData();
	}

	onSelectDate(event: any) {
		this.selectedStartDate.set(event.fromDate);
		this.selectedEndDate.set(event.toDate);
		this.currentPage.set(1);
		this.fetchData();
	}

	onTypeSelected(type: ProjectFormType | null) {
		this.selectedType.set(type);
		this.currentPage.set(1);
		this.fetchData();
	}

	onStatusSelected(status: FormStatus | null) {
		this.selectedStatus.set(status);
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

	onDownload(item: ProjectConstructionProgressListingResponseModel) {
		if (!item.documentDownloadUrl) return;
		window.open(item.documentDownloadUrl, '_blank', 'noopener');
	}

	setupBreadcrumbs() {
		const projectId = this.projectId();
		this.breadcrumbItems.set([
			{ label: 'Projects', url: '/projects' },
			{
				label: this.project()?.projectName || 'Project Details',
				url: projectId ? `/projects/${projectId}` : '',
			},
			{
				label: 'Construction Progress',
				url: projectId ? `/projects/${projectId}/construction-progress` : '',
				isActive: true,
			},
		]);
	}

	onCreateForm(type: ProjectFormType) {
		const projectId = this.projectId();
		if (!projectId || this.isCreateFormDisabled(type)) return;

		switch (type) {
			case ProjectFormType.WarrantyForm:
				this.router.navigate([`/projects/${projectId}/add-warranty-form`]);
				break;
			case ProjectFormType.HandoverForm:
				this.router.navigate([`/projects/${projectId}/add-handover-form`]);
				break;
			case ProjectFormType.SiteUpdateForm:
				this.router.navigate([`/projects/${projectId}/add-site-update-form`]);
				break;
			case ProjectFormType.DefectChecklistForm:
				this.router.navigate([`/projects/${projectId}/add-defect-checklist`]);
				break;
			default:
				break;
		}
	}

	onEdit(item: ProjectConstructionProgressListingResponseModel) {
		const projectId = item?.projectId || this.projectId();
		if (!projectId || !item?.id) return;

		this.router.navigate([`/projects/${projectId}/add-defect-checklist/${item.id}`]);
	}

	onRowClick(item: ProjectConstructionProgressListingResponseModel) {
		const projectId = item?.projectId || this.projectId();
		if (!projectId || !item?.id) return;

		if (item.type === ProjectFormType.WarrantyForm) {
			this.router.navigate([`/projects/${projectId}/warranty-form/${item.id}`]);
			return;
		}

		if (item.type === ProjectFormType.HandoverForm) {
			this.router.navigate([`/projects/${projectId}/handover-form/${item.id}`]);
			return;
		}

		if (item.type === ProjectFormType.SiteUpdateForm) {
			this.router.navigate([`/projects/${projectId}/site-update-form/${item.id}`]);
			return;
		}

		if (item.type === ProjectFormType.DefectChecklistForm) {
			this.router.navigate([`/projects/${projectId}/defect-checklist/${item.id}`]);
		}
	}

	async onDelete(item: ProjectConstructionProgressListingResponseModel) {
		if (!item?.id) return;

		const popup = this.popupService.open({
			title: 'Delete Form',
			message: 'Are you sure you want to delete this form?',
			isConfirm: true,
		});

		const confirmed = await popup.result;
		if (!confirmed) return;

		let deleteRequest;
		switch (item.type) {
			case ProjectFormType.WarrantyForm:
				deleteRequest = this.projectService.deleteWarrantyForm(item.id);
				break;
			case ProjectFormType.HandoverForm:
				deleteRequest = this.projectService.deleteHandoverForm(item.id);
				break;
			case ProjectFormType.SiteUpdateForm:
				deleteRequest = this.projectService.deleteSiteUpdateForm(item.id);
				break;
			case ProjectFormType.DefectChecklistForm:
				deleteRequest = this.projectService.deleteDefectChecklistForm(item.id);
				break;
			default:
				return;
		}

		deleteRequest.subscribe({
			next: () => {
				this.fetchData();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}
}
