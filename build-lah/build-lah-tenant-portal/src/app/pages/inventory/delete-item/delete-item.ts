import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { ErrorService } from '../../../core/services/error.service';
import { InventoryService } from '../../../core/services/api/inventory.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-delete-item',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './delete-item.html',
	styleUrl: './delete-item.scss',
})
export class DeleteItem {
	// ==================== Inputs ====================
	@Input() itemId: string;

	// ==================== UI State ====================
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep it';
	isLoading: boolean = false;

	constructor(
		private inventoryService: InventoryService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	// ==================== Action Handlers ====================
	onDelete() {
		this.isLoading = true;

		this.inventoryService
			.deleteInventoryItemById(this.itemId)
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
