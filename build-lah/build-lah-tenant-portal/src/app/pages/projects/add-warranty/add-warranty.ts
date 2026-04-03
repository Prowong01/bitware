import { Component, signal, WritableSignal } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
	CreateWarrantyFormRequestModel,
	ProjectDetailResponseModel,
} from '../../../core/models/project/project-model';
import { Subscription } from 'rxjs';
import { PopupService } from '../../../shared/services/popup.service';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { TenantService } from '../../../core/services/api/tenant.service';
import { CommunicationService } from '../../../core/services/communication.service';

@Component({
	selector: 'app-add-warranty',
	imports: [Breadcrumb, ReactiveFormsModule, FormInput, Button],
	templateUrl: './add-warranty.html',
	styleUrl: './add-warranty.scss',
})
export class AddWarranty {
	protected title = 'Projects';
	form: FormGroup;
	breadcrumbItems: WritableSignal<BreadcrumbItemModel[]> = signal([]);
	isLoading: WritableSignal<boolean> = signal(false);
	showFormErrors: WritableSignal<boolean> = signal(false);
	projectId: WritableSignal<string | null> = signal(null);
	project: ProjectDetailResponseModel | null = null;
	userDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);

	routeSubscription: Subscription;
	dataSubscription: Subscription;

	FormInputType = FormInputType;
	getFormControlFromFormGroup = getFormControlFromFormGroup;

	constructor(
		private route: ActivatedRoute,
		private projectService: ProjectService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private router: Router,
		private popupService: PopupService,
		private tenantService: TenantService,
		private communicationService: CommunicationService
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.fetchTenantUsers();

		this.form = this.formBuilder.group({
			clientName: ['', [Validators.required]],
			contactName: ['', [Validators.required]],
			contactAddress: ['', [Validators.required]],
			projectCode: ['', [Validators.required]],
			consultantUserId: ['', [Validators.required]],
			requiredWorkingDays: ['', [Validators.required, Validators.min(1)]],
			dateOfHandover: [new Date(), [Validators.required]],
			warrantyValidUntilDate: [new Date(), [Validators.required]],
		});

		this.routeSubscription = this.route.paramMap.subscribe((paramMap) => {
			const id = paramMap.get('id');
			this.projectId.set(id);
			this.fetchProject();
		});
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	fetchProject() {
		if (!this.projectId()) return;

		this.dataSubscription = this.projectService.getProjectById(this.projectId()).subscribe({
			next: (response) => {
				if (!response.isHandler) {
					const popup = this.errorService.showError({
						message: 'You do not have permission to edit this project.',
					});
					popup.result.then(() => {
						this.router.navigate(['/projects']);
					});
				}

				this.project = response;
				this.setupBreadcrumbs();
				this.populateForm();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	fetchTenantUsers() {
		this.tenantService.getAllUsers().subscribe({
			next: (data) => {
				this.userDropdownOptions.set(
					data.map((user) => ({
						label: user.fullName,
						value: user.id,
					}))
				);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	populateForm() {
		this.form.get('projectCode')?.setValue(this.project?.projectCode || '');
		this.form.get('projectCode')?.disable();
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
			{ label: 'Add Warranty', url: '', isActive: true },
		]);
	}

	onCancel() {
		if (!this.projectId()) return;
		this.router.navigate([`/projects/${this.projectId()}/construction-progress`]);
	}

	onSubmit() {
		if (!this.projectId()) return;

		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormErrors.set(true);
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading.set(true);

		const model: CreateWarrantyFormRequestModel = {
			projectId: this.projectId(),
			clientName: this.form.get('clientName')?.value,
			contactName: this.form.get('contactName')?.value,
			contactAddress: this.form.get('contactAddress')?.value,
			projectCode: this.form.get('projectCode')?.value,
			consultantUserId: this.form.get('consultantUserId')?.value,
			requiredWorkingDays: this.form.get('requiredWorkingDays')?.value,
			dateOfHandover: this.form.get('dateOfHandover')?.value,
			warrantyValidUntilDate: this.form.get('warrantyValidUntilDate')?.value,
		};

		this.projectService
			.createWarrantyForm(model)
			.subscribe({
				next: () => {
					const popup = this.popupService.open({
						title: 'Success',
						message: 'Warranty form created successfully.',
					});
					popup.result.then(() => {
						this.router.navigate([`/projects/${this.projectId()}/construction-progress`]);
					});
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isLoading.set(false);
			});
	}
}
