import { Component, signal, WritableSignal } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
	HandoverFormDetailResponseModel,
	ProjectDetailResponseModel,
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
	selector: 'app-handover-details',
	imports: [Breadcrumb, ReactiveFormsModule, FormInput, Button],
	templateUrl: './handover-details.html',
	styleUrl: './handover-details.scss',
})
export class HandoverDetails {
	protected title = 'Projects';
	form: FormGroup;
	breadcrumbItems: WritableSignal<BreadcrumbItemModel[]> = signal([]);
	projectId: WritableSignal<string | null> = signal(null);
	handoverFormId: WritableSignal<string | null> = signal(null);
	project: ProjectDetailResponseModel | null = null;
	handoverForm: HandoverFormDetailResponseModel | null = null;
	userDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	consultantPatchIndex: WritableSignal<number | null> = signal(null);

	routeSubscription: Subscription;
	projectSubscription: Subscription;
	handoverSubscription: Subscription;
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
		});

		this.fetchTenantUsers();

		this.routeSubscription = this.route.paramMap.subscribe((paramMap) => {
			const id = paramMap.get('id');
			const handoverFormId = paramMap.get('handoverFormId');
			this.projectId.set(id);
			this.handoverFormId.set(handoverFormId);
			this.fetchProject();
			this.fetchHandoverForm();
		});
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.projectSubscription?.unsubscribe();
		this.handoverSubscription?.unsubscribe();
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

	fetchHandoverForm() {
		if (!this.handoverFormId()) return;

		this.handoverSubscription?.unsubscribe();
		this.handoverSubscription = this.projectService
			.getHandoverFormById(this.handoverFormId())
			.subscribe({
				next: (response) => {
					this.handoverForm = response;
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
		if (!this.handoverForm) return;

		this.form.patchValue({
			clientName: this.handoverForm.clientName,
			contactName: this.handoverForm.contactName,
			contactAddress: this.handoverForm.contactAddress,
			projectCode: this.handoverForm.projectCode,
			consultantUserId: this.handoverForm.consultantUserId,
			requiredWorkingDays: this.handoverForm.requiredWorkingDays,
		});

		this.form.disable({ emitEvent: false });
	}

	updateConsultantPatchIndex() {
		if (!this.handoverForm || this.userDropdownOptions().length === 0) return;

		const index = this.userDropdownOptions().findIndex(
			(option) => option.value === this.handoverForm.consultantUserId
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
			{ label: 'Handover Details', url: '', isActive: true },
		]);
	}

	onBack() {
		if (!this.projectId()) return;
		this.router.navigate([`/projects/${this.projectId()}/construction-progress`]);
	}
}
