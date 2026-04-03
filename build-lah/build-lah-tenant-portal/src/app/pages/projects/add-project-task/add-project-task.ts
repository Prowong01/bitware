import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { CreateProjectTaskBoardItemRequestModel } from '../../../core/models/project/project-model';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { TenantService } from '../../../core/services/api/tenant.service';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';

@Component({
	selector: 'app-add-project-task',
	imports: [PopupHeader, PopupFooter, ReactiveFormsModule, FormInput],
	templateUrl: './add-project-task.html',
	styleUrl: './add-project-task.scss',
})
export class AddProjectTask {
	@Input() taskBoardId: string | null = null;
	@Input() nextDisplayOrder: number | null = null;
	form: FormGroup;
	showFormError: boolean = false;
	isLoading: boolean = false;
	userDropdownOptions: DropdownMenuOption[] = [];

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
		this.fetchTenantUsers();
	}

	fetchTenantUsers() {
		this.tenantService.getTenantDropdown().subscribe({
			next: (data) => {
				this.userDropdownOptions = data.map((user) => ({
					label: user.fullName,
					value: user.id,
				}));
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	setupForm() {
		this.form = this.formBuilder.group({
			taskName: ['', [Validators.required]],
			dueDate: [new Date(), [Validators.required]],
			dueTime: [new Date(), [Validators.required]],
			assigneeUserIds: [[]],
		});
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

		const model: CreateProjectTaskBoardItemRequestModel = {
			taskBoardId: this.taskBoardId!,
			isHeader: false,
			taskName: this.form.get('taskName')!.value,
			isDone: false,
			dueDateTime: dueDate,
			assigneeUserIds: this.form.get('assigneeUserIds')!.value || undefined,
			displayOrder: this.nextDisplayOrder || 0,
		};

		this.projectService
			.addProjectTaskBoardItem(model)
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
