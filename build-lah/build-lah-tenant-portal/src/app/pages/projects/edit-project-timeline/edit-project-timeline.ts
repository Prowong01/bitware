import { Component, Input, signal, SimpleChanges, WritableSignal } from '@angular/core';
import { EditableTable } from '../../../shared/components/data-display/editable-table/editable-table';
import {
	AddProjectTimelineRequestModel,
	ProjectTimelineResponseModel,
	TimelineListingRequestModel,
} from '../../../core/models/project/project-model';
import { EditableTableHeader } from '../../../core/models/ui/table';
import { EditableTableInputType, TagColor } from '../../../core/models/ui/enum';
import {
	ProjectTimelineCategory,
	ProjectTimelineCategoryDescription,
	ProjectTimelineStatus,
	ProjectTimelineStatusColorMapping,
	ProjectTimelineStatusDescription,
} from '../../../core/models/project/enum';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';

@Component({
	selector: 'app-edit-project-timeline',
	imports: [EditableTable],
	templateUrl: './edit-project-timeline.html',
	styleUrl: './edit-project-timeline.scss',
})
export class EditProjectTimeline {
	@Input() projectId: string | null = null;

	categoryOptions: DropdownMenuOption[] = Object.entries(ProjectTimelineCategoryDescription).map(
		([key, value]) => ({
			label: value,
			value: key,
		})
	);

	data: WritableSignal<ProjectTimelineResponseModel[]> = signal([]);
	headers: EditableTableHeader[] = [
		{
			label: 'Category',
			key: 'category',
			type: EditableTableInputType.enum,
			isEditable: true,
			selectOptions: Object.entries(ProjectTimelineCategoryDescription).map(
				([key, description]) => ({
					label: description,
					value: key,
				})
			),
			enumDescription: ProjectTimelineCategoryDescription,
			editFunction: this.onProjectTimelineEdit.bind(this),
		},
		{
			label: 'Description',
			key: 'description',
			type: EditableTableInputType.long,
			isEditable: true,
			editFunction: this.onProjectTimelineEdit.bind(this),
		},
		{
			label: 'Start Date',
			key: 'startAt',
			type: EditableTableInputType.date,
			isEditable: true,
			editFunction: this.onProjectTimelineEdit.bind(this),
		},
		{
			label: 'Est. End Date',
			key: 'endAt',
			type: EditableTableInputType.date,
			isEditable: true,
			editFunction: this.onProjectTimelineEdit.bind(this),
		},
		{
			label: 'Status',
			key: 'status',
			type: EditableTableInputType.enumTag,
			isEditable: true,
			tagSelectOptions: Object.entries(ProjectTimelineStatusDescription).map(
				([key, description]) => ({
					color: this.getTagColor(key),
					label: description,
					value: key,
				})
			),
			enumDescription: ProjectTimelineStatusDescription,
			tags: ProjectTimelineStatusColorMapping,
			editFunction: this.onProjectTimelineEdit.bind(this),
		},
		{
			label: 'Remarks',
			key: 'remark',
			type: EditableTableInputType.long,
			isEditable: true,
			editFunction: this.onProjectTimelineEdit.bind(this),
		},
	];

	constructor(private projectService: ProjectService, private errorService: ErrorService) {}

	ngOnInit() {
		this.fetchData();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes && changes['projectId']) {
			this.fetchData();
		}
	}

	fetchData() {
		if (!this.projectId) return;

		const model: TimelineListingRequestModel = {
			projectId: this.projectId || '',
			skip: null,
			take: 100,
			currentPage: null,
			orderBy: 'StartAt',
			isOrderByDesc: false,
		};

		this.projectService.getProjectTimelineListing(model).subscribe({
			next: (res) => {
				this.data.set(res.data);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	onProjectTimelineAdd() {
		const model: AddProjectTimelineRequestModel = {
			projectId: this.projectId || '',
			category: this.categoryOptions[0].value,
			description: '',
			startAt: new Date(),
			endAt: new Date(new Date().setDate(new Date().getDate() + 7)),
			status: ProjectTimelineStatus.NotStarted,
			remarks: '',
		};

		this.projectService.addProjectTimeline(model).subscribe({
			next: (res) => {
				this.fetchData();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	onProjectTimelineEdit(item: any) {
		const model: AddProjectTimelineRequestModel = {
			projectId: item.projectId,
			category: item.category,
			description: item.description.value,
			startAt: item.startAt ? new Date(item.startAt) : null,
			endAt: item.endAt ? new Date(item.endAt) : null,
			status: item.status,
			remarks: item.remarks.value || '',
		};

		this.projectService.editProjectTimeline(item.id, model).subscribe({
			next: (res) => {
				this.fetchData();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	getTagColor(key: string): TagColor {
		return (
			ProjectTimelineStatusColorMapping.find(
				(mapping) => mapping.label === ProjectTimelineStatusDescription[key]
			)?.color || TagColor.grey
		);
	}
}
