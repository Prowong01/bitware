import { Component, Input, signal, WritableSignal } from '@angular/core';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ProjectService } from '../../../core/services/api/project.service';
import {
	AddProjectPaymentTimelineRequestModel,
	ProjectPaymentTimelineListingRequestModel,
	ProjectPaymentTimelineResponseModel,
} from '../../../core/models/project/project-model';
import { ErrorService } from '../../../core/services/error.service';
import { EditableTable } from '../../../shared/components/data-display/editable-table/editable-table';
import { EditableTableHeader } from '../../../core/models/ui/table';
import { EditableTableInputType } from '../../../core/models/ui/enum';
import {
	ProjectPaymentTimelineStatusColorMapping,
	ProjectPaymentTimelineStatusDescription,
} from '../../../core/models/project/enum';

@Component({
	selector: 'app-edit-payment-timeline',
	imports: [EditableTable],
	templateUrl: './edit-payment-timeline.html',
	styleUrl: './edit-payment-timeline.scss',
})
export class EditPaymentTimeline {
	@Input() projectId: string | null = null;

	data: WritableSignal<ProjectPaymentTimelineResponseModel[]> = signal([]);
	headers: EditableTableHeader[] = [
		{
			label: 'Stage',
			key: 'stageNumber',
			type: EditableTableInputType.default,
			isEditable: false,
		},
		{
			label: 'Description',
			key: 'description',
			type: EditableTableInputType.long,
			isEditable: false,
		},
		{
			label: 'Due Date',
			key: 'dueDate',
			type: EditableTableInputType.date,
			isEditable: true,
			editFunction: this.onPaymentTimelineEdit.bind(this),
		},
		{
			label: 'Status',
			key: 'status',
			type: EditableTableInputType.enumTag,
			isEditable: false,
			enumDescription: ProjectPaymentTimelineStatusDescription,
			tags: ProjectPaymentTimelineStatusColorMapping,
		},
		{
			label: 'Remarks',
			key: 'remark',
			type: EditableTableInputType.long,
			isEditable: true,
			editFunction: this.onPaymentTimelineEdit.bind(this),
		},
	];

	constructor(private projectService: ProjectService, private errorService: ErrorService) {}

	ngOnInit() {
		this.fetchData();
	}

	fetchData() {
		if (!this.projectId) return;

		const model: ProjectPaymentTimelineListingRequestModel = {
			projectId: this.projectId || '',
			skip: null,
			take: 1000,
			currentPage: null,
			orderBy: 'ProjectPaymentTermStage.StageNumber',
			isOrderByDesc: false,
		};

		this.projectService.getProjectPaymentTimelineListing(model).subscribe({
			next: (res) => {
				this.data.set(res.data);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	onPaymentTimelineEdit(item: any) {
		const model: AddProjectPaymentTimelineRequestModel = {
			projectId: this.projectId || '',
			projectPaymentTermStageId: item.projectPaymentTermStageId,
			dueDate: item.dueDate ? new Date(item.dueDate) : null,
			description: item.description,
			status: item.status,
			remark: item.remark.value,
		};

		this.projectService.editProjectPaymentTimeline(item.id, model).subscribe({
			next: (res) => {
				this.fetchData();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}
}
