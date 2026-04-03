import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { InventoryService } from '../../../core/services/api/inventory.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-delete-category',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './delete-category.html',
	styleUrl: './delete-category.scss',
})
export class DeleteCategory {
	// ==================== Inputs ====================
	@Input() categoryId: string;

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
			.deleteInventoryCategoryById(this.categoryId)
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
