import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../layout/popup-header/popup-header';
import { PopupFooter } from '../../layout/popup-footer/popup-footer';
import { AttachmentService } from '../../../../core/services/api/attachment.service';
import { ErrorService } from '../../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { FormsModule } from '@angular/forms';

@Component({
	selector: 'app-delete-folder',
	imports: [PopupHeader, PopupFooter, FormsModule],
	templateUrl: './delete-folder.html',
	styleUrl: './delete-folder.scss',
})
export class DeleteFolder {
	@Input() folderId: string | null = null;

	isLoading: boolean = false;
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep it';
	isChecked: boolean = true;

	constructor(
		private attachmentService: AttachmentService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	onDelete() {
		if (!this.folderId) return;

		this.isLoading = true;

		this.attachmentService
			.deleteFolder(this.folderId, this.isChecked)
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
