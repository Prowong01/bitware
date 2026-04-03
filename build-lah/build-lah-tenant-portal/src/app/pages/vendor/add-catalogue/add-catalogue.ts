import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ErrorService } from '../../../core/services/error.service';
import { VendorSupplierService } from '../../../core/services/api/vendor-supplier.service';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import {
	CreateCatalogueRequestModel,
	CreateCatalogueResponseModel,
} from '../../../core/models/vendor-supplier/vendor-supplier-model';
import { AllFileFormat } from '../../../core/constants/general.constants';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-add-catalogue',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './add-catalogue.html',
	styleUrl: './add-catalogue.scss',
})
export class AddCatalogue {
	// ==================== Inputs ====================
	@Input() vendorId: string = '';

	// ==================== Form ====================
	form: FormGroup;
	showFormError: boolean = false;
	isLoading: boolean = false;
	acceptedFileTypes: string = AllFileFormat.join(',');
	multipleFiles: boolean = false;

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
			file: [null, [Validators.required]],
		});
	}

	// ==================== Action Handlers ====================
	onCreate() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: CreateCatalogueRequestModel = {
			vendorSupplierId: this.vendorId,
			name: this.form.get('name')?.value,
			file: this.form.get('file')?.value,
		};

		this.vendorService
			.createCatalogue(model)
			.subscribe({
				next: (value: CreateCatalogueResponseModel) => {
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
