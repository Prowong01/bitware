import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { DashboardService } from '../../../core/services/api/dashboard.service';
import { ErrorService } from '../../../core/services/error.service';
import { CreatePersonalTaskRequestModel } from '../../../core/models/dashboard/dashboard-model';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';

@Component({
	selector: 'app-add-personal-task',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './add-personal-task.html',
	styleUrl: './add-personal-task.scss',
})
export class AddPersonalTask {
	form: FormGroup;
	showFormError: boolean = false;
	isLoading: boolean = false;
	taskCount: number = 0;

	FormInputType = FormInputType;
	getFormControlFromFormGroup = getFormControlFromFormGroup;

	constructor(
		private dashboardService: DashboardService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private activeModal: NgbActiveModal
	) {}

	ngOnInit() {
		this.form = this.formBuilder.group({
			taskName: ['', [Validators.required]],
			dueDate: [null],
			dueTime: [null],
		});
	}

	onSave() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.form.markAllAsDirty();
			this.showFormError = true;
			return;
		}

		this.isLoading = true;

		let dueDateTime: Date | undefined;
		const dueDate = this.form.get('dueDate')!.value;
		const dueTime = this.form.get('dueTime')!.value;

		if (dueDate) {
			dueDateTime = new Date(dueDate);
			if (dueTime) {
				const [hours, minutes, seconds] = dueTime.split(':');
				dueDateTime.setHours(hours, minutes, seconds || 0);
			}
		}

		const model: CreatePersonalTaskRequestModel = {
			taskName: this.form.get('taskName')!.value,
			isDone: false,
			dueDateTime,
			displayOrder: this.taskCount + 1,
		};

		this.dashboardService
			.createPersonalTask(model)
			.subscribe({
				next: () => {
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
