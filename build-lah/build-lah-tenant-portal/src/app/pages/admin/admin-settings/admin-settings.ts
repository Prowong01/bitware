import { ChangeDetectorRef, Component, signal, WritableSignal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminSettingService } from '../../../core/services/api/admin-setting.service';
import { ErrorService } from '../../../core/services/error.service';
import { response } from 'express';
import {
	DocumentPrefixSettingsResponseModel,
	UpdateDocumentPrefixSettingsRequestModel,
} from '../../../core/models/tenant/tenant-model';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { FormInputType } from '../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { CommunicationService } from '../../../core/services/communication.service';

@Component({
	selector: 'app-admin-settings',
	imports: [ReactiveFormsModule, FormInput, Button],
	templateUrl: './admin-settings.html',
	styleUrl: './admin-settings.scss',
})
export class AdminSettings {
	protected title = 'Admin Settings';

	projectForm: FormGroup;
	varianceOrderForm: FormGroup;
	quotationForm: FormGroup;
	clientInvoiceForm: FormGroup;
	vendorInvoiceForm: FormGroup;
	clientPaymentForm: FormGroup;
	vendorPaymentForm: FormGroup;
	isProjectLoading: WritableSignal<boolean> = signal(false);
	isVarianceOrderLoading: WritableSignal<boolean> = signal(false);
	isQuotationLoading: WritableSignal<boolean> = signal(false);
	isClientInvoiceLoading: WritableSignal<boolean> = signal(false);
	isVendorInvoiceLoading: WritableSignal<boolean> = signal(false);
	isClientPaymentLoading: WritableSignal<boolean> = signal(false);
	isVendorPaymentLoading: WritableSignal<boolean> = signal(false);
	showProjectFormError: boolean = false;
	showVarianceOrderFormError: boolean = false;
	showQuotationFormError: boolean = false;
	showClientInvoiceFormError: boolean = false;
	showVendorInvoiceFormError: boolean = false;
	showClientPaymentFormError: boolean = false;
	showVendorPaymentFormError: boolean = false;

	data: WritableSignal<DocumentPrefixSettingsResponseModel | null> = signal(null);

	FormInputType = FormInputType;
	getFormControlFromFormGroup = getFormControlFromFormGroup;

	constructor(
		private formBuilder: FormBuilder,
		private adminSettingService: AdminSettingService,
		private errorService: ErrorService,
		private communicationService: CommunicationService
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.setupForms();
		this.fetchData();
	}

	setupForms() {
		this.projectForm = this.formBuilder.group({
			projectPrefix: ['', [Validators.required]],
		});

		this.varianceOrderForm = this.formBuilder.group({
			varianceOrderPrefix: ['', [Validators.required]],
		});

		this.quotationForm = this.formBuilder.group({
			quotationPrefix: ['', [Validators.required]],
		});

		this.clientInvoiceForm = this.formBuilder.group({
			clientInvoicePrefix: ['', [Validators.required]],
		});

		this.vendorInvoiceForm = this.formBuilder.group({
			vendorInvoicePrefix: ['', [Validators.required]],
		});

		this.clientPaymentForm = this.formBuilder.group({
			clientPaymentPrefix: ['', [Validators.required]],
		});

		this.vendorPaymentForm = this.formBuilder.group({
			vendorPaymentPrefix: ['', [Validators.required]],
		});
	}

	fetchData() {
		this.adminSettingService.getDocumentPrefixSettings().subscribe({
			next: (response) => {
				this.data.set(response);
				this.populateForms();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	populateForms() {
		if (this.data) {
			this.projectForm.patchValue({
				projectPrefix: this.data().projectPrefix,
			});

			this.varianceOrderForm.patchValue({
				varianceOrderPrefix: this.data().varianceOrderPrefix,
			});

			this.quotationForm.patchValue({
				quotationPrefix: this.data().quotationPrefix,
			});

			this.clientInvoiceForm.patchValue({
				clientInvoicePrefix: this.data().clientInvoicePrefix,
			});

			this.vendorInvoiceForm.patchValue({
				vendorInvoicePrefix: this.data().vendorInvoicePrefix,
			});

			this.clientPaymentForm.patchValue({
				clientPaymentPrefix: this.data().clientPaymentPrefix,
			});

			this.vendorPaymentForm.patchValue({
				vendorPaymentPrefix: this.data().vendorPaymentPrefix,
			});
		}
	}

	onProjectSave() {
		if (this.projectForm.invalid) {
			this.showProjectFormError = true;
			this.projectForm.markAllAsDirty();
			return;
		}

		this.isProjectLoading.set(true);

		const model: UpdateDocumentPrefixSettingsRequestModel = {
			projectPrefix: this.projectForm.get('projectPrefix').value,
		};

		this.adminSettingService
			.updateDocumentPrefixSettings(model)
			.subscribe({
				next: (response) => {
					this.fetchData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isProjectLoading.set(false);
			});
	}

	onVarianceOrderSave() {
		if (this.varianceOrderForm.invalid) {
			this.showVarianceOrderFormError = true;
			this.varianceOrderForm.markAllAsDirty();
			return;
		}

		this.isVarianceOrderLoading.set(true);

		const model: UpdateDocumentPrefixSettingsRequestModel = {
			varianceOrderPrefix: this.varianceOrderForm.get('varianceOrderPrefix').value,
		};

		this.adminSettingService
			.updateDocumentPrefixSettings(model)
			.subscribe({
				next: (response) => {
					this.fetchData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isVarianceOrderLoading.set(false);
			});
	}

	onQuotationSave() {
		if (this.quotationForm.invalid) {
			this.showQuotationFormError = true;
			this.quotationForm.markAllAsDirty();
			return;
		}

		this.isQuotationLoading.set(true);

		const model: UpdateDocumentPrefixSettingsRequestModel = {
			quotationPrefix: this.quotationForm.get('quotationPrefix').value,
		};

		this.adminSettingService
			.updateDocumentPrefixSettings(model)
			.subscribe({
				next: (response) => {
					this.fetchData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isQuotationLoading.set(false);
			});
	}

	onClientInvoiceSave() {
		if (this.clientInvoiceForm.invalid) {
			this.showClientInvoiceFormError = true;
			this.clientInvoiceForm.markAllAsDirty();
			return;
		}

		this.isClientInvoiceLoading.set(true);

		const model: UpdateDocumentPrefixSettingsRequestModel = {
			clientInvoicePrefix: this.clientInvoiceForm.get('clientInvoicePrefix').value,
		};

		this.adminSettingService
			.updateDocumentPrefixSettings(model)
			.subscribe({
				next: (response) => {
					this.fetchData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isClientInvoiceLoading.set(false);
			});
	}

	onVendorInvoiceSave() {
		if (this.vendorInvoiceForm.invalid) {
			this.showVendorInvoiceFormError = true;
			this.vendorInvoiceForm.markAllAsDirty();
			return;
		}

		this.isVendorInvoiceLoading.set(true);

		const model: UpdateDocumentPrefixSettingsRequestModel = {
			vendorInvoicePrefix: this.vendorInvoiceForm.get('vendorInvoicePrefix').value,
		};

		this.adminSettingService
			.updateDocumentPrefixSettings(model)
			.subscribe({
				next: (response) => {
					this.fetchData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isVendorInvoiceLoading.set(false);
			});
	}

	onClientPaymentSave() {
		if (this.clientPaymentForm.invalid) {
			this.showClientPaymentFormError = true;
			this.clientPaymentForm.markAllAsDirty();
			return;
		}

		this.isClientPaymentLoading.set(true);

		const model: UpdateDocumentPrefixSettingsRequestModel = {
			clientPaymentPrefix: this.clientPaymentForm.get('clientPaymentPrefix').value,
		};

		this.adminSettingService
			.updateDocumentPrefixSettings(model)
			.subscribe({
				next: (response) => {
					this.fetchData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isClientPaymentLoading.set(false);
			});
	}

	onVendorPaymentSave() {
		if (this.vendorPaymentForm.invalid) {
			this.showVendorPaymentFormError = true;
			this.vendorPaymentForm.markAllAsDirty();
			return;
		}

		this.isVendorPaymentLoading.set(true);

		const model: UpdateDocumentPrefixSettingsRequestModel = {
			vendorPaymentPrefix: this.vendorPaymentForm.get('vendorPaymentPrefix').value,
		};

		this.adminSettingService
			.updateDocumentPrefixSettings(model)
			.subscribe({
				next: (response) => {
					this.fetchData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isVendorPaymentLoading.set(false);
			});
	}
}
