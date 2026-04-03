import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { VendorSupplierService } from '../../../core/services/api/vendor-supplier.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DeleteCatalogue } from '../delete-catalogue/delete-catalogue';
import { PopupService } from '../../../shared/services/popup.service';
import { AttachmentResponseModel } from '../../../core/models/attachment/attachment-model';
import { UpdateCatalogueRequestModel } from '../../../core/models/vendor-supplier/vendor-supplier-model';
import { AllFileFormat } from '../../../core/constants/general.constants';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-edit-catalogue',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './edit-catalogue.html',
	styleUrl: './edit-catalogue.scss',
})
export class EditCatalogue {
	// ==================== Inputs ====================
	@Input() catalogueId: string;

	// ==================== Form ====================
	form: FormGroup;
	showFormError: boolean = false;
	isLoading: boolean = false;
	acceptedFileTypes: string = AllFileFormat.join(',');
	multipleFiles: boolean = false;
	existingFiles: AttachmentResponseModel[] = [];

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	// ==================== Lifecycle ====================
	constructor(
		private formBuilder: FormBuilder,
		private vendorService: VendorSupplierService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	ngOnInit() {
		this.form = this.formBuilder.group({
			name: ['', [Validators.required, Validators.maxLength(100)]],
			file: [null],
		});

		this.fetchData();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		if (!this.catalogueId) return;

		this.vendorService.getCatalogueById(this.catalogueId).subscribe({
			next: (response) => {
				this.form.patchValue({
					name: response.name,
					// file: response.file, // File cannot be patched
				});

				this.existingFiles = [response.attachment];
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Action Handlers ====================
	onEdit() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: UpdateCatalogueRequestModel = {
			id: this.catalogueId,
			name: this.form.get('name')?.value,
			file: this.form.get('file')?.value,
		};

		this.vendorService
			.updateCatalogueById(this.catalogueId, model)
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

	onOpenDelete() {
		this.activeModal.close('delete');
	}
}
