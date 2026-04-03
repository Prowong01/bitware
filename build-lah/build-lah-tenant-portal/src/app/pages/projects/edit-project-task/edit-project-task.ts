import { Component, Input, signal, WritableSignal } from '@angular/core';
import {
	ProjectTaskBoardItemResponseModel,
	UpdateProjectTaskBoardItemRequestModel,
} from '../../../core/models/project/project-model';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TenantService } from '../../../core/services/api/tenant.service';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';

@Component({
	selector: 'app-edit-project-task',
	imports: [PopupHeader, FormInput, PopupFooter, ReactiveFormsModule],
	templateUrl: './edit-project-task.html',
	styleUrl: './edit-project-task.scss',
})
export class EditProjectTask {
	@Input() taskBoardId: string | null = null;
	@Input() data: ProjectTaskBoardItemResponseModel | null = null;
	form: FormGroup;
	showFormError: boolean = false;
	isLoading: boolean = false;
	userDropdownOptions: DropdownMenuOption[] = [];
	assigneePatchData: WritableSignal<DropdownMenuOption[]> = signal([]);
	patchDate: WritableSignal<Date | null> = signal(null);
	patchTime: WritableSignal<string | null> = signal(null);

	FormInputType = FormInputType;
	getFormControlFromFormGroup = getFormControlFromFormGroup;

	constructor(
		private projectService: ProjectService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private activeModal: NgbActiveModal,
		private tenantService: TenantService
	) {}

	ngOnInit() {
		this.setupForm();
	}

	fetchTenantUsers() {
		this.tenantService.getTenantDropdown().subscribe({
			next: (data) => {
				this.userDropdownOptions = data.map((user) => ({
					label: user.fullName,
					value: user.id,
				}));

				this.populateForm();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	setupForm() {
		const dueDate = new Date(this.data?.dueDateTime || '');
		const dueTime = dueDate.toTimeString().split(' ')[0]; // Get time in HH:MM:SS format

		this.form = this.formBuilder.group({
			taskName: [this.data?.taskName, [Validators.required]],
			dueDate: [dueDate, [Validators.required]],
			dueTime: [dueTime, [Validators.required]],
			assigneeUserIds: [this.data?.assignees.map((user) => user.userId) || []],
		});

		this.fetchTenantUsers();
	}

	populateForm() {
		if (this.data) {
			if (this.data.dueDateTime) {
				const dueDate = new Date(this.data?.dueDateTime || '');
				const dueTime = dueDate.toTimeString().split(' ')[0];

				this.patchDate.set(dueDate);
				this.patchTime.set(dueTime);

				this.form.get('dueDate')!.setValue(dueDate);
				this.form.get('dueTime')!.setValue(dueTime);
			}

			this.form.get('taskName')!.setValue(this.data.taskName);

			this.form
				.get('assigneeUserIds')!
				.setValue(this.data?.assignees.map((user) => user.userId) || []);

			this.assigneePatchData.set(
				this.userDropdownOptions.filter((option) =>
					this.data?.assignees.some((assignee) => assignee.userId === option.value)
				)
			);
		}
	}

	onOpenDelete() {
		this.activeModal.close('delete');
	}

	onSave() {
		if (!this.taskBoardId) return;

		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.form.markAllAsDirty();
			this.showFormError = true;
			return;
		}

		this.isLoading = true;

		const dueDate = new Date(this.form.get('dueDate')!.value);
		const dueTime = this.form.get('dueTime')!.value;
		const [hours, minutes, seconds] = dueTime.split(':');
		dueDate.setHours(hours, minutes, seconds);

		const model: UpdateProjectTaskBoardItemRequestModel = {
			taskBoardId: this.taskBoardId!,
			isHeader: false,
			taskName: this.form.get('taskName')!.value,
			isDone: false,
			dueDateTime: dueDate,
			assigneeUserIds: this.form.get('assigneeUserIds')!.value || undefined,
			displayOrder: this.data.displayOrder,
		};

		this.projectService
			.updateProjectTaskBoardItem(this.data.id, model)
			.subscribe({
				next: (response) => {
					this.activeModal.close(true);
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isLoading = false;
			});
	}
}
