import { Component, Input } from '@angular/core';
import { FileNode } from '../../../core/models/ui/file-explorer';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ErrorService } from '../../../core/services/error.service';
import { VendorSupplierService } from '../../../core/services/api/vendor-supplier.service';
import { BulkDeleteCatalogueRequestModel } from '../../../core/models/vendor-supplier/vendor-supplier-model';

@Component({
	selector: 'app-bulk-delete-catalogues',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './bulk-delete-catalogues.html',
	styleUrl: './bulk-delete-catalogues.scss',
})
export class BulkDeleteCatalogues {
	// ==================== Inputs ====================
	@Input() selectedNodes: FileNode[] = [];

	// ==================== UI State ====================
	isLoading: boolean = false;
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep them';

	// ==================== Lifecycle ====================
	constructor(
		private activeModal: NgbActiveModal,
		private errorService: ErrorService,
		private vendorService: VendorSupplierService
	) {}

	// ==================== Action Handlers ====================
	onDelete() {
		this.isLoading = true;

		const model: BulkDeleteCatalogueRequestModel = {
			catalogueIds: this.selectedNodes.map((node) => node.id),
		};

		this.vendorService
			.bulkDeleteCatalogues(model)
			.subscribe({
				next: (response) => {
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
