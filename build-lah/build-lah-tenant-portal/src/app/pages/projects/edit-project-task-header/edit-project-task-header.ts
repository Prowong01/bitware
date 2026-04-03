import { Component, Input } from '@angular/core';
import {
	ProjectTaskBoardItemResponseModel,
	UpdateProjectTaskBoardItemRequestModel,
} from '../../../core/models/project/project-model';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';

@Component({
	selector: 'app-edit-project-task-header',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './edit-project-task-header.html',
	styleUrl: './edit-project-task-header.scss',
})
export class EditProjectTaskHeader {
	@Input() taskBoardId: string | null = null;
	@Input() data: ProjectTaskBoardItemResponseModel | null = null;
	form: FormGroup;
	showFormError: boolean = false;
	isLoading: boolean = false;

	FormInputType = FormInputType;
	getFormControlFromFormGroup = getFormControlFromFormGroup;

	constructor(
		private projectService: ProjectService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private activeModal: NgbActiveModal
	) {}

	ngOnInit() {
		this.setupForm();
	}

	setupForm() {
		this.form = this.formBuilder.group({
			headerText: [this.data?.headerText, [Validators.required]],
		});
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

		const model: UpdateProjectTaskBoardItemRequestModel = {
			taskBoardId: this.taskBoardId!,
			isHeader: true,
			headerText: this.form.get('headerText')!.value,
			isDone: false,
			dueDateTime: this.data.dueDateTime,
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
