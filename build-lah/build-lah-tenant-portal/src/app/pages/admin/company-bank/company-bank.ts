import { Component, signal, WritableSignal } from '@angular/core';
import { CommunicationService } from '../../../core/services/communication.service';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { CompanyBankDetailsListingResponseModel } from '../../../core/models/tenant/tenant-model';
import { BankDescription, TagColor } from '../../../core/models/ui/enum';
import { PopupService } from '../../../shared/services/popup.service';
import { AdminSettingService } from '../../../core/services/api/admin-setting.service';
import { ErrorService } from '../../../core/services/error.service';
import { AddCompanyBank } from './add-company-bank/add-company-bank';
import { EditCompanyBank } from './edit-company-bank/edit-company-bank';
import { DeleteCompanyBank } from './delete-company-bank/delete-company-bank';
import { Tag } from '../../../shared/components/data-display/tag/tag';

@Component({
	selector: 'app-company-bank',
	imports: [Button, Tag],
	templateUrl: './company-bank.html',
	styleUrl: './company-bank.scss',
})
export class CompanyBank {
	// ==================== Route & State ====================
	protected title = 'Company Bank Details';

	// ==================== Data & State / Data Maps ====================
	bankDetails: WritableSignal<CompanyBankDetailsListingResponseModel[]> = signal([]);

	// ==================== UI State ====================
	isDuplicateLoading: boolean = false;
	isMarkAsDefaultLoading: boolean = false;

	// ==================== Reassigned Variables ====================
	TagColor = TagColor;
	BankDescription = BankDescription;

	constructor(
		private communicationService: CommunicationService,
		private popupService: PopupService,
		private adminSettingService: AdminSettingService,
		private errorService: ErrorService
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.fetchData();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.adminSettingService.getCompanyBankDetailsListing().subscribe({
			next: (response) => {
				this.bankDetails.set(response);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Popup Handlers ====================
	onOpenCreate() {
		const popup = this.popupService.openCustom(AddCompanyBank);

		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	onOpenEdit(bankDetailsId: string) {
		const popup = this.popupService.openCustom(EditCompanyBank);
		popup.componentInstance.bankDetailsId = bankDetailsId;

		popup.result.then((result) => {
			if (result == 'delete') {
				this.onOpenDelete(bankDetailsId);
			} else if (result) {
				this.fetchData();
			}
		});
	}

	onOpenDelete(bankDetailsId: string) {
		const popup = this.popupService.openCustom(DeleteCompanyBank);
		popup.componentInstance.paymentTermId = bankDetailsId;

		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	// ==================== Action Handlers ====================
	onMarkAsDefault(bankDetailsId: string) {
		this.isMarkAsDefaultLoading = true;

		const selectedTerm = this.bankDetails().find((bank) => bank.id === bankDetailsId);

		this.adminSettingService
			.markCompanyBankDetailsAsPrimary(bankDetailsId)
			.subscribe({
				next: () => {
					this.fetchData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isMarkAsDefaultLoading = false;
			});
	}
}
