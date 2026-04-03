import { Component, Input, signal, WritableSignal } from '@angular/core';
import { PopupHeader } from '../../layout/popup-header/popup-header';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { AttachmentService } from '../../../../core/services/api/attachment.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ErrorService } from '../../../../core/services/error.service';
import {
	FolderResponseModel,
	UpdateFolderRequestModel,
} from '../../../../core/models/attachment/attachment-model';
import { FormInput } from '../../forms/form-input/form-input';
import { PopupFooter } from '../../layout/popup-footer/popup-footer';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-update-folder',
	imports: [PopupHeader, FormInput, PopupFooter, ReactiveFormsModule],
	templateUrl: './update-folder.html',
	styleUrl: './update-folder.scss',
})
export class UpdateFolder {
	@Input() folderId: string | null;
	form: WritableSignal<FormGroup | null> = signal(null);
	showFormError: boolean = false;
	isLoading: boolean = false;
	data: FolderResponseModel;

	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private formBuilder: FormBuilder,
		private attachmentService: AttachmentService,
		private activeModal: NgbActiveModal,
		private errorService: ErrorService
	) {}

	ngOnInit() {
		this.form.set(
			this.formBuilder.group({
				folderName: ['', [Validators.required]],
			})
		);

		this.fetchData();
	}

	fetchData() {
		if (!this.folderId) return;

		this.attachmentService.getFolderById(this.folderId).subscribe({
			next: (res) => {
				this.data = res;
				this.setupForm();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	setupForm() {
		this.form().get('folderName')?.setValue(this.data.name);
	}

	onEdit() {
		if (!this.folderId) return;

		this.form().markAllAsTouched();
		if (this.form().invalid) {
			this.showFormError = true;
			this.form().markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: UpdateFolderRequestModel = {
			name: this.form().get('folderName')?.value,
		};

		this.attachmentService
			.updateFolder(this.folderId, model)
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
