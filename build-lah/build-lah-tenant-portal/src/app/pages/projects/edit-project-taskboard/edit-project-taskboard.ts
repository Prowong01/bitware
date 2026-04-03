import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
	ProjectTaskBoardResponseModel,
	RenameProjectTaskBoardRequestModel,
} from '../../../core/models/project/project-model';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-edit-project-taskboard',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './edit-project-taskboard.html',
	styleUrl: './edit-project-taskboard.scss',
})
export class EditProjectTaskboard {
	@Input() data: ProjectTaskBoardResponseModel;
	isLoading: boolean = false;
	showFormError: boolean = false;
	form: FormGroup;

	FormInputType = FormInputType;
	getFormControlFromFormGroup = getFormControlFromFormGroup;

	constructor(
		private formBuilder: FormBuilder,
		private projectService: ProjectService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	ngOnInit() {
		this.setupForm();
	}

	setupForm() {
		this.form = this.formBuilder.group({
			taskBoardName: [this.data.taskBoardName || '', [Validators.required]],
		});
	}

	onSave() {
		this.form.markAllAsTouched();
		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: RenameProjectTaskBoardRequestModel = {
			name: this.getFormControlFromFormGroup(this.form, 'taskBoardName').value,
		};

		this.projectService
			.renameProjectTaskBoard(this.data.id, model)
			.subscribe({
				next: () => {
					this.activeModal.close();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isLoading = false;
			});
	}

	onOpenDelete() {
		this.activeModal.close('delete');
	}
}
