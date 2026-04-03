import { Component, signal, WritableSignal } from '@angular/core';
import { CommunicationService } from '../../core/services/communication.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UpdateUserProfileRequestModel, UserProfile } from '../../core/models/user/user-profile';
import { Subscription } from 'rxjs';
import { getFormControlFromFormGroup } from '../../core/utils/form-control-util';
import { FormInputType } from '../../core/models/ui/enum';
import { FormInput } from '../../shared/components/forms/form-input/form-input';
import { BulkAttachmentResultModel } from '../../core/models/attachment/attachment-model';
import { AddPhoto } from '../../shared/components/file-management/add-photo/add-photo';
import { PopupService } from '../../shared/services/popup.service';
import { AccountService } from '../../core/services/api/account.service';
import { ErrorService } from '../../core/services/error.service';
import { Button } from '../../shared/components/ui-elements/button/button';

@Component({
	selector: 'app-user-settings',
	imports: [ReactiveFormsModule, FormInput, Button],
	templateUrl: './user-settings.html',
	styleUrl: './user-settings.scss',
})
export class UserSettings {
	protected title = 'User Settings';
	form: FormGroup;
	showFormError: boolean = false;
	isLoading: boolean = false;
	data: WritableSignal<UserProfile | null> = signal(null);
	profileSubscription: Subscription;
	logoPreviewUrl: WritableSignal<string | null> = signal(null);

	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private communicationService: CommunicationService,
		private popupService: PopupService,
		private formBuilder: FormBuilder,
		private accountService: AccountService,
		private errorService: ErrorService
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);
		this.setupForm();

		this.profileSubscription = this.communicationService.currentUserProfile$.subscribe(
			(profile) => {
				this.data.set(profile);
				if (profile && profile.profileAttachmentUrl) {
					this.logoPreviewUrl.set(profile.profileAttachmentUrl);
				}

				this.populateForm();
			}
		);
	}

	ngOnDestroy() {
		this.profileSubscription?.unsubscribe();
	}

	setupForm() {
		this.form = this.formBuilder.group({
			profileAttachmentId: [null],
			fullName: ['', [Validators.required]],
			identityNo: [''],
			phoneNumber: ['', [Validators.required]],
		});
	}

	populateForm() {
		if (this.data()) {
			this.form.get('profileAttachmentId')?.setValue(this.data().profileAttachmentId);
			this.form.get('fullName')?.setValue(this.data().fullName);
			this.form.get('identityNo')?.setValue(this.data().identityNo);
			this.form.get('phoneNumber')?.setValue(this.data().phoneNumber);
		}
	}

	onSave() {
		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: UpdateUserProfileRequestModel = {
			profileAttachmentId: this.form.get('profileAttachmentId')?.value || undefined,
			fullName: this.form.get('fullName')?.value,
			identityNo: this.form.get('identityNo')?.value,
			phoneNumber: this.form.get('phoneNumber')?.value,
		};

		this.accountService
			.updateUserProfile(model)
			.subscribe({
				next: (response) => {
					const popup = this.popupService.open({
						title: 'Success',
						message: 'User profile has been updated successfully.',
					});

					popup.result.then(() => {
						this.accountService.getUserprofile(true).subscribe();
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
				this.form.get('profileAttachmentId')?.setValue(result[0].data.id);
				this.logoPreviewUrl.set(result[0].data.displayUrl);
			}
		});
	}
}
