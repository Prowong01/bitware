import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { CreateProjectTaskBoardRequestModel } from '../../../core/models/project/project-model';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-add-task-board',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './add-task-board.html',
	styleUrl: './add-task-board.scss',
})
export class AddTaskBoard {
	@Input() projectId: string | null = null;

	form: FormGroup;
	showFormError: boolean = false;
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
			name: ['', [Validators.required]],
		});
	}

	onSave() {
		if (!this.projectId) return;
		if (!this.validateForm()) return;

		const model: CreateProjectTaskBoardRequestModel = {
			projectId: this.projectId,
			taskBoardName: this.form.controls['name'].value,
		};
		this.projectService.createProjectTaskBoards(model).subscribe({
			next: (result) => {
				this.activeModal.close(result);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	validateForm() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return false;
		}

		return true;
	}
}
