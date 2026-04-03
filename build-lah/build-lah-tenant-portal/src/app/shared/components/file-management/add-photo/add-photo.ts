import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../layout/popup-header/popup-header';
import { FormInput } from '../../forms/form-input/form-input';
import { PopupFooter } from '../../layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { ErrorService } from '../../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AttachmentService } from '../../../../core/services/api/attachment.service';
import {
	BulkUploadAttachmentsRequestModel,
	UploadAttachmentRequestModel,
} from '../../../../core/models/attachment/attachment-model';
import {
	AttachmentContentCategory,
	AttachmentModule,
	AttachmentSubModule,
} from '../../../../core/models/attachment/enum';
import { ImageFileFormat } from '../../../../core/constants/general.constants';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-add-photo',
	imports: [PopupHeader, FormInput, PopupFooter, ReactiveFormsModule],
	templateUrl: './add-photo.html',
	styleUrl: './add-photo.scss',
})
export class AddPhoto {
	@Input() referenceId: string;
	@Input() module: AttachmentModule = AttachmentModule.Lead;
	@Input() subModule: AttachmentSubModule | null = null;
	@Input() parentFolderId: string | null = null;
	@Input() multipleFiles: boolean = true;
	form: FormGroup;
	showFormError: boolean = false;
	isLoading: boolean = false;
	acceptedFileTypes: string = ImageFileFormat.join(',');
	placeholderText: string = 'Select files to upload';

	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private formBuilder: FormBuilder,
		private attachmentService: AttachmentService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal
	) {}

	ngOnInit() {
		this.form = this.formBuilder.group({
			files: [null, [Validators.required]],
		});

		this.buildPlaceholderText();
	}

	buildPlaceholderText() {
		if (this.multipleFiles) {
			this.placeholderText = `Supported file types: JPG, JPEG, PNG. Total file size not exceeding 1GB`;
		} else {
			this.placeholderText = `Supported file types: JPG, JPEG, PNG. Max file size not exceeding 100MB`;
		}
	}

	onCreate() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const files = this.form.get('files')?.value as FileList;

		const model: BulkUploadAttachmentsRequestModel = {
			files: files,
			referenceId: this.referenceId,
			module: this.module,
			subModule: this.subModule,
			contentCategory: AttachmentContentCategory.Photos,
			folderId: this.parentFolderId,
		};

		this.attachmentService
			.bulkUploadAttachments(model)
			.subscribe({
				next: (response) => {
					this.activeModal.close(response.results);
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
