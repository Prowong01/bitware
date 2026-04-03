import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../layout/popup-header/popup-header';
import { PopupFooter } from '../../layout/popup-footer/popup-footer';
import { AttachmentService } from '../../../../core/services/api/attachment.service';
import { ErrorService } from '../../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-delete-attachment',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './delete-attachment.html',
	styleUrl: './delete-attachment.scss',
})
export class DeleteAttachment {
	@Input() attachmentId: string | null = null;

	isLoading: boolean = false;
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep it';
	isChecked: boolean = false;

	constructor(
		private attachmentService: AttachmentService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	onDelete() {
		if (!this.attachmentId) return;

		this.isLoading = true;

		this.attachmentService
			.deleteAttachmentById(this.attachmentId)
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
