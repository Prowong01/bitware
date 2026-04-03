import { Component, Input } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { DashboardService } from '../../../core/services/api/dashboard.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import {
	CreatePersonalTaskRequestModel,
	PersonalTaskResponseModel,
} from '../../../core/models/dashboard/dashboard-model';

@Component({
	selector: 'app-edit-personal-task',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './edit-personal-task.html',
	styleUrl: './edit-personal-task.scss',
})
export class EditPersonalTask {
	@Input() data: PersonalTaskResponseModel | null = null;
	taskNameControl: FormControl<string> = new FormControl('', Validators.required);
	isLoading: boolean = false;
	showFormError: boolean = false;

	constructor(
		private dashboardService: DashboardService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	ngOnInit() {
		if (this.data) {
			this.taskNameControl.setValue(this.data.taskName);
		}
	}

	onOpenDelete() {
		this.activeModal.close('delete');
	}

	onEdit() {
		if (!this.data) return;

		this.taskNameControl.markAsTouched();

		if (this.taskNameControl.invalid) {
			this.showFormError = true;
			return;
		}

		this.isLoading = true;

		const model: CreatePersonalTaskRequestModel = {
			taskName: this.taskNameControl.value,
			isDone: this.data.isDone,
			dueDateTime: this.data.dueDateTime,
			displayOrder: this.data.displayOrder,
		};

		this.dashboardService
			.updatePersonalTask(this.data.id, model)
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
