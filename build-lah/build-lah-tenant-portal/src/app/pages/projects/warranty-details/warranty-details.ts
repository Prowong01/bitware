import { Component, signal, WritableSignal } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
	ProjectDetailResponseModel,
	WarrantyFormDetailResponseModel,
} from '../../../core/models/project/project-model';
import { Subscription } from 'rxjs';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { TenantService } from '../../../core/services/api/tenant.service';
import { CommunicationService } from '../../../core/services/communication.service';

@Component({
	selector: 'app-warranty-details',
	imports: [Breadcrumb, ReactiveFormsModule, FormInput, Button],
	templateUrl: './warranty-details.html',
	styleUrl: './warranty-details.scss',
})
export class WarrantyDetails {
	protected title = 'Projects';
	form: FormGroup;
	breadcrumbItems: WritableSignal<BreadcrumbItemModel[]> = signal([]);
	projectId: WritableSignal<string | null> = signal(null);
	warrantyFormId: WritableSignal<string | null> = signal(null);
	project: ProjectDetailResponseModel | null = null;
	warrantyForm: WarrantyFormDetailResponseModel | null = null;
	userDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	consultantPatchIndex: WritableSignal<number | null> = signal(null);

	routeSubscription: Subscription;
	projectSubscription: Subscription;
	warrantySubscription: Subscription;
	tenantSubscription: Subscription;

	FormInputType = FormInputType;
	getFormControlFromFormGroup = getFormControlFromFormGroup;

	constructor(
		private route: ActivatedRoute,
		private projectService: ProjectService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private router: Router,
		private tenantService: TenantService,
		private communicationService: CommunicationService
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.form = this.formBuilder.group({
			clientName: [''],
			contactName: [''],
			contactAddress: [''],
			projectCode: [''],
			consultantUserId: [''],
			requiredWorkingDays: [''],
			dateOfHandover: [''],
			warrantyValidUntilDate: [''],
		});

		this.fetchTenantUsers();

		this.routeSubscription = this.route.paramMap.subscribe((paramMap) => {
			const id = paramMap.get('id');
			const warrantyFormId = paramMap.get('warrantyFormId');
			this.projectId.set(id);
			this.warrantyFormId.set(warrantyFormId);
			this.fetchProject();
			this.fetchWarrantyForm();
		});
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.projectSubscription?.unsubscribe();
		this.warrantySubscription?.unsubscribe();
		this.tenantSubscription?.unsubscribe();
	}

	fetchProject() {
		if (!this.projectId()) return;

		this.projectSubscription?.unsubscribe();
		this.projectSubscription = this.projectService.getProjectById(this.projectId()).subscribe({
			next: (response) => {
				this.project = response;
				this.setupBreadcrumbs();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	fetchWarrantyForm() {
		if (!this.warrantyFormId()) return;

		this.warrantySubscription?.unsubscribe();
		this.warrantySubscription = this.projectService
			.getWarrantyFormById(this.warrantyFormId())
			.subscribe({
				next: (response) => {
					this.warrantyForm = response;
					this.populateForm();
					this.updateConsultantPatchIndex();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			});
	}

	fetchTenantUsers() {
		this.tenantSubscription?.unsubscribe();
		this.tenantSubscription = this.tenantService.getAllUsers().subscribe({
			next: (data) => {
				this.userDropdownOptions.set(
					data.map((user) => ({
						label: user.fullName,
						value: user.id,
					}))
				);
				this.updateConsultantPatchIndex();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	populateForm() {
		if (!this.warrantyForm) return;

		this.form.patchValue({
			clientName: this.warrantyForm.clientName,
			contactName: this.warrantyForm.contactName,
			contactAddress: this.warrantyForm.contactAddress,
			projectCode: this.warrantyForm.projectCode,
			consultantUserId: this.warrantyForm.consultantUserId,
			requiredWorkingDays: this.warrantyForm.requiredWorkingDays,
			dateOfHandover: this.warrantyForm.dateOfHandover
				? new Date(this.warrantyForm.dateOfHandover)
				: null,
			warrantyValidUntilDate: this.warrantyForm.warrantyValidUntilDate
				? new Date(this.warrantyForm.warrantyValidUntilDate)
				: null,
		});

		this.form.disable({ emitEvent: false });
	}

	updateConsultantPatchIndex() {
		if (!this.warrantyForm || this.userDropdownOptions().length === 0) return;

		const index = this.userDropdownOptions().findIndex(
			(option) => option.value === this.warrantyForm.consultantUserId
		);
		this.consultantPatchIndex.set(index >= 0 ? index : null);
	}

	setupBreadcrumbs() {
		this.breadcrumbItems.set([
			{ label: 'Projects', url: '/projects' },
			{
				label: this.project?.projectName || 'Project Details',
				url: `/projects/${this.projectId()}`,
			},
			{
				label: 'Construction Progress',
				url: `/projects/${this.projectId()}/construction-progress`,
			},
			{ label: 'Warranty Details', url: '', isActive: true },
		]);
	}

	onBack() {
		if (!this.projectId()) return;
		this.router.navigate([`/projects/${this.projectId()}/construction-progress`]);
	}
}
