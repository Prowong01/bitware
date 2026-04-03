import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { VendorSupplierService } from '../../../core/services/api/vendor-supplier.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-delete-vendor',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './delete-vendor.html',
	styleUrl: './delete-vendor.scss',
})
export class DeleteVendor {
	// ==================== Inputs ====================
	@Input() vendorId: string;

	// ==================== UI State ====================
	isLoading: boolean = false;
	deleteLabel: string = 'Yes, deactivate';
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
			.deleteVendorSupplierById(this.vendorId)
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
