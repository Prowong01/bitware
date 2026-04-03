import { Component, signal, WritableSignal } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
	DefectChecklistFormDetailResponseModel,
	ProjectDetailResponseModel,
} from '../../../core/models/project/project-model';
import { DefectChecklistItemStatus } from '../../../core/models/project/enum';
import { forkJoin, Subscription } from 'rxjs';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { CommunicationService } from '../../../core/services/communication.service';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';

@Component({
	selector: 'app-defect-checklist-details',
	imports: [Breadcrumb, ReactiveFormsModule, FormInput, Button],
	templateUrl: './defect-checklist-details.html',
	styleUrl: './defect-checklist-details.scss',
})
export class DefectChecklistDetails {
	protected title = 'Projects';
	form: FormGroup;
	breadcrumbItems: WritableSignal<BreadcrumbItemModel[]> = signal([]);
	projectId: WritableSignal<string | null> = signal(null);
	defectChecklistFormId: WritableSignal<string | null> = signal(null);
	project: ProjectDetailResponseModel | null = null;
	defectChecklistForm: DefectChecklistFormDetailResponseModel | null = null;

	routeSubscription: Subscription;
	dataSubscription: Subscription;

	FormInputType = FormInputType;
	getFormControlFromFormGroup = getFormControlFromFormGroup;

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
		private communicationService: CommunicationService
	) {
		this.form = this.formBuilder.group({
			projectName: [''],
			checklists: this.formBuilder.array([]),
		});
	}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.routeSubscription = this.route.paramMap.subscribe((paramMap) => {
			const id = paramMap.get('id');
			const formId = paramMap.get('defectChecklistFormId');
			this.projectId.set(id);
			this.defectChecklistFormId.set(formId);
			this.fetchProject();
		});
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	fetchProject() {
		if (!this.projectId() || !this.defectChecklistFormId()) return;

		const apiCalls: any = [
			this.projectService.getProjectById(this.projectId()),
			this.projectService.getDefectChecklistFormById(this.defectChecklistFormId()),
		];

		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: (results: any) => {
				const [projectResponse, defectChecklistResponse] = results;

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
		}

		const checklistsArray = this.getChecklistsFormArray();
		checklistsArray.clear();

		if (this.defectChecklistForm?.checklist) {
			this.defectChecklistForm.checklist.forEach((checklistItem) => {
				const checklistGroup = this.createChecklistFormGroup();
				const statusIndex = this.statusDropdownOptions.findIndex(
					(option) => option.value === checklistItem.checklistStatus
				);

				checklistGroup.patchValue({
					name: checklistItem.checklistName,
					beforeRemarks: checklistItem.beforeRemarks || '',
					afterRemarks: checklistItem.afterRemarks || '',
					status: checklistItem.checklistStatus,
					statusPatchIndex: statusIndex !== -1 ? statusIndex : -1,
					existingBeforeAttachments: checklistItem.beforeAttachments || [],
					existingAfterAttachments: checklistItem.afterAttachments || [],
				});

				checklistsArray.push(checklistGroup);
			});
		}

		this.form.disable({ emitEvent: false });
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
			{ label: 'Defect Checklist Details', url: '', isActive: true },
		]);
	}

	onBack() {
		if (!this.projectId()) return;
		this.router.navigate([`/projects/${this.projectId()}/construction-progress`]);
	}

	getChecklistsFormArray(): FormArray {
		return this.form.get('checklists') as FormArray;
	}

	getFormControlFromChecklist(checklist: any, controlName: string) {
		return this.getFormControlFromFormGroup(checklist as FormGroup, controlName);
	}

	createChecklistFormGroup(): FormGroup {
		return this.formBuilder.group({
			name: [''],
			beforeFiles: [null],
			beforeRemarks: [''],
			afterFiles: [null],
			afterRemarks: [''],
			status: [DefectChecklistItemStatus.InProgress],
			statusPatchIndex: [0],
			existingBeforeAttachments: [[]],
			existingAfterAttachments: [[]],
		});
	}

	getExistingBeforeAttachments(checklist: any): any[] {
		const checklistGroup = checklist as FormGroup;
		return checklistGroup.get('existingBeforeAttachments')?.value || [];
	}

	getExistingAfterAttachments(checklist: any): any[] {
		const checklistGroup = checklist as FormGroup;
		return checklistGroup.get('existingAfterAttachments')?.value || [];
	}

	isImageFile(attachment: any): boolean {
		if (!attachment?.displayUrl && !attachment?.fileName) return false;
		const fileName = attachment.fileName || '';
		const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'];
		const extension = this.getFileExtension(fileName).toLowerCase();
		return imageExtensions.includes(extension);
	}

	getFileExtension(fileName: string): string {
		if (!fileName) return '';
		const parts = fileName.split('.');
		return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
	}
}
