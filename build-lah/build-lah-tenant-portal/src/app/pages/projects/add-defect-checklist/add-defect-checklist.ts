import { ChangeDetectorRef, Component, signal, WritableSignal } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
	UpsertDefectChecklistFormRequestModel,
	DefectChecklistFormDetailResponseModel,
	DefectChecklistItemRequestModel,
	ProjectDetailResponseModel,
} from '../../../core/models/project/project-model';
import { DefectChecklistItemStatus, FormStatus } from '../../../core/models/project/enum';
import { forkJoin, Subscription } from 'rxjs';
import { PopupService } from '../../../shared/services/popup.service';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { CommunicationService } from '../../../core/services/communication.service';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';

@Component({
	selector: 'app-add-defect-checklist',
	imports: [Breadcrumb, ReactiveFormsModule, FormInput, Button],
	templateUrl: './add-defect-checklist.html',
	styleUrl: './add-defect-checklist.scss',
})
export class AddDefectChecklist {
	protected title = 'Projects';
	form: FormGroup;
	breadcrumbItems: WritableSignal<BreadcrumbItemModel[]> = signal([]);
	isLoading: WritableSignal<boolean> = signal(false);
	showFormErrors: WritableSignal<boolean> = signal(false);
	projectId: WritableSignal<string | null> = signal(null);
	defectChecklistFormId: string | null = null;
	project: ProjectDetailResponseModel | null = null;
	defectChecklistForm: DefectChecklistFormDetailResponseModel | null = null;

	routeSubscription: Subscription;
	dataSubscription: Subscription;

	FormInputType = FormInputType;
	getFormControlFromFormGroup = getFormControlFromFormGroup;

	// Status dropdown options
	statusDropdownOptions: DropdownMenuOption[] = [
		{ label: 'In Progress', value: DefectChecklistItemStatus.InProgress },
		{ label: 'Completed', value: DefectChecklistItemStatus.Completed },
	];

	constructor(
		private route: ActivatedRoute,
		private projectService: ProjectService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private router: Router,
		private popupService: PopupService,
		private communicationService: CommunicationService,
    private cdr: ChangeDetectorRef
	) {
		// Initialize form in constructor to ensure it exists when template renders
		this.form = this.formBuilder.group({
			projectName: ['', [Validators.required]],
			checklists: this.formBuilder.array([
				this.createChecklistFormGroup(),
			]),
		});
	}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.routeSubscription = this.route.paramMap.subscribe((paramMap) => {
			const id = paramMap.get('id');
			this.projectId.set(id);
			this.defectChecklistFormId = paramMap.get('defectChecklistFormId');
			this.fetchProject();
		});
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	fetchProject() {
		if (!this.projectId()) return;

		const apiCalls: any = [this.projectService.getProjectById(this.projectId())];

		if (this.defectChecklistFormId) {
			apiCalls.push(this.projectService.getDefectChecklistFormById(this.defectChecklistFormId));
		}

		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: (results: any) => {
				const [projectResponse, defectChecklistResponse] = results;

				if (!projectResponse.isHandler) {
					const popup = this.errorService.showError({
						message: 'You do not have permission to edit this project.',
					});
					popup.result.then(() => {
						this.router.navigate(['/projects']);
					});
					return;
				}

				this.project = projectResponse;
				this.defectChecklistForm = defectChecklistResponse || null;
				this.setupBreadcrumbs();
				this.populateForm();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	populateForm() {
		if (this.project?.projectName) {
			this.form.get('projectName')?.setValue(this.project.projectName);
			this.form.get('projectName')?.disable();
		}

		// Populate form with existing defect checklist data if editing
		if (this.defectChecklistForm) {
			const checklistsArray = this.getChecklistsFormArray();
			checklistsArray.clear();

			this.defectChecklistForm.checklist.forEach((checklistItem) => {
				const checklistGroup = this.createChecklistFormGroup();
				
				// Find the index of the matching status option
				const statusIndex = this.statusDropdownOptions.findIndex(
					(option) => option.value === checklistItem.checklistStatus
				);
				
				checklistGroup.patchValue({
					name: checklistItem.checklistName,
					beforeRemarks: checklistItem.beforeRemarks || '',
					afterRemarks: checklistItem.afterRemarks || '',
					status: checklistItem.checklistStatus, // Map status enum value
					statusPatchIndex: statusIndex !== -1 ? statusIndex : -1,
					existingBeforeAttachments: checklistItem.beforeAttachments || [],
					existingAfterAttachments: checklistItem.afterAttachments || [],
				});

				checklistsArray.push(checklistGroup);
			});
		}
	}

	setupBreadcrumbs() {
		const breadcrumbLabel = this.defectChecklistFormId
			? 'Edit Defect Checklist Form'
			: 'Create Defect Checklist Form';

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
			{ label: breadcrumbLabel, url: '', isActive: true },
		]);
	}

	onCancel() {
		if (!this.projectId()) return;
		this.router.navigate([`/projects/${this.projectId()}/construction-progress`]);
	}

	saveAsDraft() {
		this.submitForm(FormStatus.Draft, 'Defect checklist saved as draft successfully.', false);
	}

	onSubmit() {
		this.submitForm(FormStatus.Submitted, 'Defect checklist created successfully.', true);
	}

	private submitForm(status: FormStatus, successMessage: string, requireValidation: boolean) {
		if (!this.projectId()) return;

		if (requireValidation) {
			this.form.markAllAsTouched();

			const checklistErrors = this.validateChecklistAttachments();
			if (this.form.invalid || checklistErrors) {
				this.showFormErrors.set(true);
				this.form.markAllAsDirty();
				return;
			}
		}

		this.isLoading.set(true);

		const checklists: DefectChecklistItemRequestModel[] = this.getChecklistsFormArray().controls.map(
			(checklistControl: FormGroup) => {
				const beforeFiles = checklistControl.get('beforeFiles')?.value;
				const afterFiles = checklistControl.get('afterFiles')?.value;
				const existingBeforeAttachments = checklistControl.get('existingBeforeAttachments')?.value || [];
				const existingAfterAttachments = checklistControl.get('existingAfterAttachments')?.value || [];

				return {
					checklistName: checklistControl.get('name')?.value,
					beforeAttachments: Array.isArray(beforeFiles) ? beforeFiles : beforeFiles ? [beforeFiles] : [],
					beforeExisting: existingBeforeAttachments.length > 0 ? existingBeforeAttachments : undefined,
					beforeRemarks: checklistControl.get('beforeRemarks')?.value || '',
					afterAttachments: Array.isArray(afterFiles) ? afterFiles : afterFiles ? [afterFiles] : [],
					afterExisting: existingAfterAttachments.length > 0 ? existingAfterAttachments : undefined,
					afterRemarks: checklistControl.get('afterRemarks')?.value || '',
					checklistStatus: checklistControl.get('status')?.value,
				};
			}
		);

		const model: UpsertDefectChecklistFormRequestModel = {
			projectId: this.projectId()!,
			projectName: this.form.get('projectName')?.value,
			status: status,
			checklist: checklists,
		};

		this.projectService.upsertDefectChecklistForm(model).subscribe({
			next: () => {
				const popup = this.popupService.open({
					title: 'Success',
					message: successMessage,
				});
				popup.result.then(() => {
					this.router.navigate([`/projects/${this.projectId()}/construction-progress`]);
				});
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		}).add(() => {
			this.isLoading.set(false);
		});
	}

	// ==================== Checklist FormArray Helpers ====================
	getChecklistsFormArray(): FormArray {
		return this.form.get('checklists') as FormArray;
	}

	getFormControlFromChecklist(checklist: any, controlName: string) {
		return this.getFormControlFromFormGroup(checklist as FormGroup, controlName);
	}

	createChecklistFormGroup(): FormGroup {
		// Find the index of InProgress status (default)
		const defaultStatusIndex = this.statusDropdownOptions.findIndex(
			(option) => option.value === DefectChecklistItemStatus.InProgress
		);
		
		return this.formBuilder.group({
			name: ['', [Validators.required]],
			beforeFiles: [null],
			beforeRemarks: ['', [Validators.required]],
			afterFiles: [null],
			afterRemarks: ['', [Validators.required]],
			status: [DefectChecklistItemStatus.InProgress, [Validators.required]], // Default to InProgress
			statusPatchIndex: [defaultStatusIndex !== -1 ? defaultStatusIndex : 0], // Index for dropdown patchIndex
			existingBeforeAttachments: [[]], // Store existing attachments from API
			existingAfterAttachments: [[]], // Store existing attachments from API
		});
	}

	private validateChecklistAttachments(): boolean {
		let hasErrors = false;
		this.getChecklistsFormArray().controls.forEach((checklistControl: FormGroup) => {
			const beforeFiles = checklistControl.get('beforeFiles')?.value;
			const afterFiles = checklistControl.get('afterFiles')?.value;
			const existingBeforeAttachments =
				checklistControl.get('existingBeforeAttachments')?.value || [];
			const existingAfterAttachments =
				checklistControl.get('existingAfterAttachments')?.value || [];

			const hasBeforeAttachments =
				(Array.isArray(beforeFiles) ? beforeFiles.length > 0 : !!beforeFiles) ||
				existingBeforeAttachments.length > 0;
			const hasAfterAttachments =
				(Array.isArray(afterFiles) ? afterFiles.length > 0 : !!afterFiles) ||
				existingAfterAttachments.length > 0;

			this.setRequiredError(checklistControl, 'beforeFiles', !hasBeforeAttachments);
			this.setRequiredError(checklistControl, 'afterFiles', !hasAfterAttachments);

			if (!hasBeforeAttachments || !hasAfterAttachments) {
				hasErrors = true;
			}
		});

		return hasErrors;
	}

	private setRequiredError(controlGroup: FormGroup, controlName: string, isMissing: boolean) {
		const control = controlGroup.get(controlName);
		if (!control) return;

		const errors = { ...(control.errors || {}) };
		if (isMissing) {
			errors['required'] = true;
			control.setErrors(errors);
		} else if (errors['required']) {
			delete errors['required'];
			control.setErrors(Object.keys(errors).length ? errors : null);
		}

		control.markAsTouched();
		control.markAsDirty();
	}

	addChecklist() {
		this.getChecklistsFormArray().push(this.createChecklistFormGroup());
	}

	deleteChecklist(index: number) {
		const checklistsArray = this.getChecklistsFormArray();
		if (checklistsArray.length > 1) {
			checklistsArray.removeAt(index);
		}
	}

	// Helper method to get existing attachments for a checklist item
	getExistingBeforeAttachments(checklist: any): any[] {
		const checklistGroup = checklist as FormGroup;
		return checklistGroup.get('existingBeforeAttachments')?.value || [];
	}

	getExistingAfterAttachments(checklist: any): any[] {
		const checklistGroup = checklist as FormGroup;
		return checklistGroup.get('existingAfterAttachments')?.value || [];
	}

	// Helper method to check if file is an image
	isImageFile(attachment: any): boolean {
		if (!attachment?.displayUrl && !attachment?.fileName) return false;
		// Check file extension or if displayUrl suggests it's an image
		const fileName = attachment.fileName || '';
		const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'];
		const extension = this.getFileExtension(fileName).toLowerCase();
		return imageExtensions.includes(extension);
	}

	// Helper method to get file extension
	getFileExtension(fileName: string): string {
		if (!fileName) return '';
		const parts = fileName.split('.');
		return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
	}

	// Remove before attachment with confirmation
	async removeBeforeAttachment(checklistIndex: number, attachmentId: string) {
		const popup = this.popupService.open({
			title: 'Remove File',
			message: 'Are you sure you want to remove this file?',
			isConfirm: true,
		});

		const result = await popup.result;
		if (result) {
			const checklistGroup = this.getChecklistsFormArray().at(checklistIndex) as FormGroup;
			const existingAttachments = checklistGroup.get('existingBeforeAttachments')?.value || [];
			const updatedAttachments = existingAttachments.filter(
				(attachment: any) => attachment.attachmentId !== attachmentId
			);
			checklistGroup.get('existingBeforeAttachments')?.setValue(updatedAttachments);
      this.cdr.detectChanges();
		}
	}

	// Remove after attachment with confirmation
	async removeAfterAttachment(checklistIndex: number, attachmentId: string) {
		const popup = this.popupService.open({
			title: 'Remove File',
			message: 'Are you sure you want to remove this file?',
			isConfirm: true,
		});

		const result = await popup.result;
		if (result) {
			const checklistGroup = this.getChecklistsFormArray().at(checklistIndex) as FormGroup;
			const existingAttachments = checklistGroup.get('existingAfterAttachments')?.value || [];
			const updatedAttachments = existingAttachments.filter(
				(attachment: any) => attachment.attachmentId !== attachmentId
			);
			checklistGroup.get('existingAfterAttachments')?.setValue(updatedAttachments);
      this.cdr.detectChanges();
		}
	}
}
