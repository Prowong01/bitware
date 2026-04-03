import { Component, signal, WritableSignal } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
	ProjectDetailResponseModel,
	SiteUpdateFormDetailResponseModel,
	SiteUpdateItemResponseModel,
} from '../../../core/models/project/project-model';
import { Subscription } from 'rxjs';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { TenantService } from '../../../core/services/api/tenant.service';
import { CommunicationService } from '../../../core/services/communication.service';
import { AttachmentResponseModel } from '../../../core/models/attachment/attachment-model';

@Component({
	selector: 'app-site-update-details',
	imports: [Breadcrumb, ReactiveFormsModule, FormInput, Button],
	templateUrl: './site-update-details.html',
	styleUrl: './site-update-details.scss',
})
export class SiteUpdateDetails {
	protected title = 'Projects';
	form: FormGroup;
	breadcrumbItems: WritableSignal<BreadcrumbItemModel[]> = signal([]);
	projectId: WritableSignal<string | null> = signal(null);
	siteUpdateFormId: WritableSignal<string | null> = signal(null);
	project: ProjectDetailResponseModel | null = null;
	siteUpdateForm: SiteUpdateFormDetailResponseModel | null = null;
	existingUpdates: SiteUpdateItemResponseModel[] = [];
	projectManagerDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	projectManagerPatchIndex: WritableSignal<number | null> = signal(null);

	routeSubscription: Subscription;
	projectSubscription: Subscription;
	siteUpdateSubscription: Subscription;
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
			projectManagerId: [''],
			updates: this.formBuilder.array([]),
		});

		this.fetchTenantUsers();

		this.routeSubscription = this.route.paramMap.subscribe((paramMap) => {
			const id = paramMap.get('id');
			const siteUpdateFormId = paramMap.get('siteUpdateFormId');
			this.projectId.set(id);
			this.siteUpdateFormId.set(siteUpdateFormId);
			this.fetchProject();
			this.fetchSiteUpdateForm();
		});
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.projectSubscription?.unsubscribe();
		this.siteUpdateSubscription?.unsubscribe();
		this.tenantSubscription?.unsubscribe();
	}

	get updates(): FormArray {
		return this.form.get('updates') as FormArray;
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

	fetchSiteUpdateForm() {
		if (!this.siteUpdateFormId()) return;

		this.siteUpdateSubscription?.unsubscribe();
		this.siteUpdateSubscription = this.projectService
			.getSiteUpdateFormById(this.siteUpdateFormId())
			.subscribe({
				next: (response) => {
					this.siteUpdateForm = response;
					this.populateForm();
					this.updateProjectManagerPatchIndex();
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
				this.projectManagerDropdownOptions.set(
					data.map((user) => ({
						label: user.fullName,
						value: user.id,
					}))
				);
				this.updateProjectManagerPatchIndex();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	populateForm() {
		if (!this.siteUpdateForm) return;

		this.form.get('projectManagerId')?.setValue(this.siteUpdateForm.projectManagerId);
		this.existingUpdates = this.siteUpdateForm.parsedUpdates || [];
		this.updates.clear();
		this.existingUpdates.forEach((update) => {
			this.updates.push(
				this.formBuilder.group({
					files: [null],
					remarks: [update.remarks],
				})
			);
		});

		this.form.disable({ emitEvent: false });
	}

	updateProjectManagerPatchIndex() {
		if (!this.siteUpdateForm || this.projectManagerDropdownOptions().length === 0) return;

		const index = this.projectManagerDropdownOptions().findIndex(
			(option) => option.value === this.siteUpdateForm.projectManagerId
		);
		this.projectManagerPatchIndex.set(index >= 0 ? index : null);
	}

	getExistingFiles(index: number): AttachmentResponseModel[] {
		return this.existingUpdates[index]?.pictures || [];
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
			{ label: 'Site Update Details', url: '', isActive: true },
		]);
	}

	onBack() {
		if (!this.projectId()) return;
		this.router.navigate([`/projects/${this.projectId()}/construction-progress`]);
	}

	toGroup(control: any): FormGroup {
		if (control instanceof FormGroup) {
			return control;
		}
		return this.formBuilder.group({});
	}
}
