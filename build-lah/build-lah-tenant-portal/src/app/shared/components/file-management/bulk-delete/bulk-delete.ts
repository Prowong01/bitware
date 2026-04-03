import { Component, Input, signal, WritableSignal } from '@angular/core';
import { PopupHeader } from '../../layout/popup-header/popup-header';
import { PopupFooter } from '../../layout/popup-footer/popup-footer';
import { FormsModule } from '@angular/forms';
import { FileNode } from '../../../../core/models/ui/file-explorer';
import { BulkDeleteAttachmentsRequestModel } from '../../../../core/models/attachment/attachment-model';
import { AttachmentService } from '../../../../core/services/api/attachment.service';
import { ErrorService } from '../../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { forkJoin } from 'rxjs';

@Component({
	selector: 'app-bulk-delete',
	imports: [PopupHeader, PopupFooter, FormsModule],
	templateUrl: './bulk-delete.html',
	styleUrl: './bulk-delete.scss',
})
export class BulkDelete {
	@Input() selectedNodes: FileNode[] = [];

	isLoading: boolean = false;
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep it';
	isChecked: boolean = true;
	isFolder: WritableSignal<boolean> = signal(false);

	constructor(
		private attachmentService: AttachmentService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	ngOnChanges() {
		this.isFolder.set(this.selectedNodes.some((node) => node.type === 'folder'));
	}

	onDelete() {
		const attachmentModel: BulkDeleteAttachmentsRequestModel = {
			attachmentIds: this.selectedNodes
				.filter((node) => node.type !== 'folder')
				.map((node) => node.id),
		};

		const folderIds: string[] = this.selectedNodes
			.filter((node) => node.type === 'folder')
			.map((node) => node.id);

		this.isLoading = true;

		const apiCalls = [];

		if (attachmentModel.attachmentIds.length > 0) {
			apiCalls.push(this.attachmentService.bulkDeleteAttachments(attachmentModel));
		}

		if (folderIds.length > 0) {
			for (const folderId of folderIds) {
				apiCalls.push(this.attachmentService.deleteFolder(folderId, this.isChecked));
			}
		}

		forkJoin(apiCalls)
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
