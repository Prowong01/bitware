import { Component, OnDestroy, OnInit, signal, WritableSignal } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import {
	AbstractControl,
	FormArray,
	FormBuilder,
	FormGroup,
	ReactiveFormsModule,
	Validators,
} from '@angular/forms';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, finalize, Observable, of, Subject, switchMap, takeUntil, tap } from 'rxjs';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { PopupService } from '../../../shared/services/popup.service';
import { CommunicationService } from '../../../core/services/communication.service';
import {
	CreateSiteUpdateFormRequestModel,
	ProjectDetailResponseModel,
} from '../../../core/models/project/project-model';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { AllFileFormat } from '../../../core/constants/general.constants';
import { TenantService } from '../../../core/services/api/tenant.service';

@Component({
	selector: 'app-add-site-update',
	imports: [Breadcrumb, ReactiveFormsModule, FormInput, Button],
	templateUrl: './add-site-update.html',
	styleUrl: './add-site-update.scss',
})
export class AddSiteUpdate implements OnInit, OnDestroy {
	private destroy$ = new Subject<void>();
	title = 'Projects';
	breadcrumbItems: WritableSignal<BreadcrumbItemModel[]> = signal([]);
	isLoading: WritableSignal<boolean> = signal(false);
	projectId: WritableSignal<string | null> = signal(null);
	project: ProjectDetailResponseModel | null = null;

	// form related
	readonly FormInputType = FormInputType;
	showFormErrors: WritableSignal<boolean> = signal(false);
	siteUpdateForm: FormGroup;
	projectManagerDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	acceptedFileTypes: string = AllFileFormat.join(',');

	constructor(
		private route: ActivatedRoute,
		private formBuilder: FormBuilder,
		private router: Router,
		private communicationService: CommunicationService,
		private projectService: ProjectService,
		private errorService: ErrorService,
		private tenantService: TenantService,
		private popupService: PopupService,
	) {}

	ngOnInit() {
		this.initForm();
		this.initPageInfo();
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	initPageInfo(): void {
		this.communicationService.passCurrentMenuItem(this.title);
		this.route.paramMap
			.pipe(
				tap((params) => {
					this.projectId.set(params.get('id'));
				}),
				switchMap(() => this.getProjectDetails()),
				takeUntil(this.destroy$),
			)
			.subscribe();
	}

	initForm(): void {
		this.siteUpdateForm = this.formBuilder.group({
			projectManagerId: [null, [Validators.required]],
			updates: this.formBuilder.array([this.updateFormGroup]),
		});

		this.tenantService
			.getAllUsers()
			.pipe(
				tap((data) => {
					this.projectManagerDropdownOptions.set(
						data.map((user) => ({
							label: user.fullName,
							value: user.id,
						})),
					);
				}),
				catchError((error) => {
					this.errorService.showError(error);
					return of(null);
				}),
				takeUntil(this.destroy$),
			)
			.subscribe();
	}

	getProjectDetails(): Observable<ProjectDetailResponseModel> {
		return this.projectService.getProjectById(this.projectId()).pipe(
			tap((project) => {
				if (!project.isHandler) {
					this.errorService
						.showError({
							message: 'You do not have permission to edit this project.',
						})
						.result.then(() => {
							this.router.navigate(['/projects']);
						});
				}

				this.project = project;
				this.setupBreadcrumbs();
			}),
			catchError((error) => {
				this.errorService.showError(error);
				return of(null);
			}),
		);
	}

	get updates(): FormArray {
		return this.siteUpdateForm.get('updates') as FormArray;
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
			{ label: 'Create Site Update Form', url: '', isActive: true },
		]);
	}

	handleAddUpdate(): void {
		this.updates.push(this.updateFormGroup);
	}

	handleDeleteUpdate(index: number): void {
		this.updates.removeAt(index);
	}

	get updateFormGroup(): FormGroup {
		return this.formBuilder.group({
			files: [null, Validators.required],
			remarks: [null, Validators.required],
		});
	}

	onCancel(): void {
		if (!this.projectId()) return;
		this.router.navigate([`/projects/${this.projectId()}/construction-progress`]);
	}

	onSubmit(): void {
		if (!this.projectId()) return;

		this.siteUpdateForm.markAllAsTouched();

		if (this.siteUpdateForm.invalid) {
			this.showFormErrors.set(true);
			this.siteUpdateForm.markAllAsDirty();
			return;
		}

		this.isLoading.set(true);
		const formModel: CreateSiteUpdateFormRequestModel = {
			projectId: this.projectId(),
			projectManagerId: this.siteUpdateForm.get('projectManagerId')?.value,
			updates: this.updates.value.map((update) => ({
				files: update.files,
				remarks: update.remarks,
			})),
		};

		this.projectService
			.createSiteUpdateForm(formModel)
			.pipe(
				tap(() => {
					this.popupService
						.open({
							title: 'Success',
							message: 'Site Update Form created successfully.',
						})
						.result.then(() => {
							this.router.navigate([`/projects/${this.projectId()}/construction-progress`]);
						});
				}),
				catchError((error) => {
					this.errorService.showError(error);
					return of(null);
				}),
				finalize(() => this.isLoading.set(false)),
				takeUntil(this.destroy$),
			)
			.subscribe();
	}

	toGroup(control: AbstractControl): FormGroup {
		if (control instanceof FormGroup) {
			return control;
		}
		return this.formBuilder.group({});
	}
}
