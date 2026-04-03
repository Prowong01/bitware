import { ChangeDetectorRef, Component, signal, WritableSignal } from '@angular/core';
import { CommunicationService } from '../../../core/services/communication.service';
import { AdminSettingService } from '../../../core/services/api/admin-setting.service';
import { ErrorService } from '../../../core/services/error.service';
import {
	CompanyProfileResponseModel,
	UpdateCompanyProfileRequestModel,
} from '../../../core/models/tenant/tenant-model';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { FormInputType } from '../../../core/models/ui/enum';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { PopupService } from '../../../shared/services/popup.service';
import { Subscription } from 'rxjs';
import { UserProfile } from '../../../core/models/user/user-profile';
import { AddPhoto } from '../../../shared/components/file-management/add-photo/add-photo';
import { AttachmentModule } from '../../../core/models/attachment/enum';
import {
	AttachmentResponseModel,
	BulkAttachmentResultModel,
} from '../../../core/models/attachment/attachment-model';
import { AttachmentService } from '../../../core/services/api/attachment.service';

@Component({
	selector: 'app-company-profile',
	imports: [ReactiveFormsModule, FormInput, Button],
	templateUrl: './company-profile.html',
	styleUrl: './company-profile.scss',
})
export class CompanyProfile {
	// ==================== Route & State ====================
	protected title = 'Company Profile';
	form: FormGroup;
	showFormError: boolean = false;
	isLoading: boolean = false;
	currencyDropdownOptions: DropdownMenuOption[] = [
		{ label: 'Malaysian Ringgit (MYR)', value: 'MYR' },
		{ label: 'Singapore Dollar (SGD)', value: 'SGD' },
		// Add more currencies as needed
	];
	data: WritableSignal<CompanyProfileResponseModel | null> = signal(null);
	currencyPatchIndex: number = 0;
	profileSubscription: Subscription;
	logoPreviewUrl: WritableSignal<string | null> = signal(null);

	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private communicationService: CommunicationService,
		private adminSettingService: AdminSettingService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private popupService: PopupService,
		private attachmentService: AttachmentService
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);
		this.setupForm();
		this.fetchData();
	}

	setupForm() {
		this.form = this.formBuilder.group({
			logoAttachmentId: [''],
			companyName: ['', [Validators.required]],
			companyRegistrationNumber: ['', [Validators.required]],
			emailAddress: ['', [Validators.required, Validators.email]],
			contactNumber: ['', [Validators.required]],
			companyAddress: ['', [Validators.required]],
			currency: ['', [Validators.required]],
		});
	}

	fetchData() {
		this.adminSettingService.getCompanyProfile().subscribe({
			next: (response) => {
				this.data.set(response);
				this.populateData();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	populateData() {
		if (this.data) {
			this.form.patchValue({
				logoAttachmentId: this.data().logoAttachmentId || null,
				companyName: this.data().companyName,
				companyRegistrationNumber: this.data().companyRegistrationNumber,
				emailAddress: this.data().emailAddress,
				contactNumber: this.data().contactNumber,
				companyAddress: this.data().companyAddress,
				currency: this.data().currency,
			});

			this.logoPreviewUrl.set(this.data().logoUrl || null);

			this.currencyPatchIndex = this.currencyDropdownOptions.findIndex(
				(option) => option.value === this.data()?.currency
			);
		}
	}

	onSave() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: UpdateCompanyProfileRequestModel = {
			logoAttachmentId: this.form.get('logoAttachmentId')?.value || undefined,
			companyName: this.form.get('companyName')?.value,
			companyRegistrationNumber: this.form.get('companyRegistrationNumber')?.value,
			emailAddress: this.form.get('emailAddress')?.value,
			contactNumber: this.form.get('contactNumber')?.value,
			companyAddress: this.form.get('companyAddress')?.value,
			currency: this.form.get('currency')?.value,
		};

		this.adminSettingService
			.updateCompanyProfile(model)
			.subscribe({
				next: () => {
					const popup = this.popupService.open({
						title: 'Success',
						message: 'Company profile has been updated successfully.',
					});

					popup.result.then(() => {
						this.fetchData();
					});
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isLoading = false;
			});
	}

	onOpenAddPhoto() {
		const popup = this.popupService.openCustom(AddPhoto);
		popup.componentInstance.referenceId = this.data().id;
		popup.componentInstance.multipleFiles = false;
		popup.result.then((result: BulkAttachmentResultModel[]) => {
			if (result) {
				this.form.get('logoAttachmentId')?.setValue(result[0].data.id);
				this.logoPreviewUrl.set(result[0].data.displayUrl);
			}
		});
	}
}
