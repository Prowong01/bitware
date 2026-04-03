import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../layout/popup-header/popup-header';
import { PopupFooter } from '../../layout/popup-footer/popup-footer';
import { FormInput } from '../../forms/form-input/form-input';
import {
	AttachmentContentCategory,
	AttachmentModule,
	AttachmentSubModule,
} from '../../../../core/models/attachment/enum';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AttachmentService } from '../../../../core/services/api/attachment.service';
import { CreateFolderRequestModel } from '../../../../core/models/attachment/attachment-model';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ErrorService } from '../../../../core/services/error.service';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-create-folder',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './create-folder.html',
	styleUrl: './create-folder.scss',
})
export class CreateFolder {
	@Input() referenceId: string;
	@Input() module: AttachmentModule = AttachmentModule.Lead;
	@Input() subModule: AttachmentSubModule | null = null;
	@Input() parentFolderId: string | null = null;
	@Input() contentCategory: AttachmentContentCategory | null = null;
	form: FormGroup;
	showFormError: boolean = false;
	isLoading: boolean = false;

	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private formBuilder: FormBuilder,
		private attachmentService: AttachmentService,
		private activeModal: NgbActiveModal,
		private errorService: ErrorService
	) {}

	ngOnInit() {
		this.form = this.formBuilder.group({
			folderName: ['', [Validators.required]],
		});
	}

	onCreate() {
		this.form.markAllAsTouched();
		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: CreateFolderRequestModel = {
			name: this.form.get('folderName')?.value,
			referenceId: this.referenceId,
			module: this.module,
			subModule: this.subModule,
			parentFolderId: this.parentFolderId,
			contentCategory: this.contentCategory,
			color: '#FFFFFF', // Default color, can be modified to accept user input
		};

		this.attachmentService
			.createFolder(model)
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
