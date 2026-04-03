import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { VendorSupplierService } from '../../../core/services/api/vendor-supplier.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-delete-catalogue',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './delete-catalogue.html',
	styleUrl: './delete-catalogue.scss',
})
export class DeleteCatalogue {
	// ==================== Inputs ====================
	@Input() catalogueId: string;

	// ==================== UI State ====================
	isLoading: boolean = false;
	deleteLabel: string = 'Yes, delete';
	cancelLabel: string = 'No, keep it';

	// ==================== Lifecycle ====================
	constructor(
		private vendorService: VendorSupplierService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	// ==================== Action Handlers ====================
	onDelete() {
		this.isLoading = true;

		this.vendorService
			.deleteCatalogueById(this.catalogueId)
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
