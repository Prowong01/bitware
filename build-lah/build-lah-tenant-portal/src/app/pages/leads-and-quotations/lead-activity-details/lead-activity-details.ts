import { Component, Input, signal, ViewChild, WritableSignal } from '@angular/core';
import { LeadService } from '../../../core/services/api/lead.service';
import { ErrorService } from '../../../core/services/error.service';
import { GetLeadActivityResponseModel } from '../../../core/models/lead/lead-model';
import { Tag } from '../../../shared/components/data-display/tag/tag';
import {
	ActivityStatus,
	ActivityStatusColorMapping,
	ActivityStatusDescription,
} from '../../../core/models/lead/enum';
import { TableColumnType, TagColor } from '../../../core/models/ui/enum';
import { MetaDataDetails } from '../../../core/models/ui/meta-data';
import { MetaData } from '../../../shared/components/data-display/meta-data/meta-data';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { PopupService } from '../../../shared/services/popup.service';
import { AddPhoto } from '../../../shared/components/file-management/add-photo/add-photo';
import { AddDocument } from '../../../shared/components/file-management/add-document/add-document';
import { AttachmentContentCategory, AttachmentModule } from '../../../core/models/attachment/enum';
import { FileExplorer } from '../../../shared/components/file-management/file-explorer/file-explorer';
import { EditLeadActivity } from '../edit-lead-activity/edit-lead-activity';
import { NgbActiveOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { DeleteLeadActivity } from '../delete-lead-activity/delete-lead-activity';

@Component({
	selector: 'app-lead-activity-details',
	imports: [Tag, MetaData, Button, FileExplorer],
	templateUrl: './lead-activity-details.html',
	styleUrl: './lead-activity-details.scss',
})
export class LeadActivityDetails {
	@Input() leadActivityId: string | null = null;
	@ViewChild('leadActivityPhotoGallery') leadActivityPhotoGallery: FileExplorer;
	@ViewChild('leadActivityDocuments') leadActivityDocuments: FileExplorer;
	data: WritableSignal<GetLeadActivityResponseModel | null> = signal(null);
	metaData: MetaDataDetails[] = [];

	ActivityStatusDescription = ActivityStatusDescription;
	ContentCategory = AttachmentContentCategory;
	AttachmentModule = AttachmentModule;

	constructor(
		private leadService: LeadService,
		private errorService: ErrorService,
		private popupService: PopupService,
		private activeOffcanvas: NgbActiveOffcanvas
	) {}

	ngOnInit() {
		this.fetchData();
	}

	fetchData() {
		if (!this.leadActivityId) return;

		this.leadService.getLeadActivityById(this.leadActivityId).subscribe({
			next: (data) => {
				this.data.set(data);
				this.buildMetaData();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	buildMetaData() {
		this.metaData = [
			{
				type: TableColumnType.date,
				label: 'Follow Up Date',
				value: this.data().followUpDate,
			},
			{
				type: TableColumnType.default,
				label: 'Follow Up Time',
				value: this.data().followUpTime,
			},
			{
				type: TableColumnType.default,
				label: 'Attendees',
				value: this.data()
					.attendees.map((attendee) => attendee.fullName)
					.join(', '),
			},
			{
				type: TableColumnType.default,
				label: 'Activity Location',
				value: this.data().activityLocation,
			},
			{
				type: TableColumnType.default,
				label: 'Activity Summary Log',
				value: this.data().notes,
			},
		];
	}

	getTagColor(status: ActivityStatus): TagColor {
		return (
			ActivityStatusColorMapping.find(
				(mapping) => mapping.label == ActivityStatusDescription[status]
			)?.color || TagColor.grey
		);
	}

	onOpenAddPhoto() {
		const popup = this.popupService.openCustom(AddPhoto);
		popup.componentInstance.referenceId = this.leadActivityId;
		popup.componentInstance.module = AttachmentModule.Lead;
		popup.result.then(() => {
			this.leadActivityPhotoGallery.fetchData();
		});
	}

	onOpenAddDocument() {
		const popup = this.popupService.openCustom(AddDocument);
		popup.componentInstance.referenceId = this.leadActivityId;
		popup.componentInstance.module = AttachmentModule.Lead;
		popup.result.then(() => {
			this.leadActivityDocuments.fetchData();
		});
	}

	onOpenEdit() {
		const popup = this.popupService.openCustom(EditLeadActivity);
		popup.componentInstance.leadActivityId = this.leadActivityId;
		popup.result.then((result) => {
			if (result == 'delete') {
				this.onOpenDelete();
			} else {
				this.fetchData();
			}
		});
	}

	onOpenDelete() {
		const popup = this.popupService.openCustom(DeleteLeadActivity);
		popup.componentInstance.leadActivityId = this.leadActivityId;
		popup.result.then(() => {
			this.activeOffcanvas.close();
		});
	}

	onClose() {
		this.activeOffcanvas.close();
	}
}
