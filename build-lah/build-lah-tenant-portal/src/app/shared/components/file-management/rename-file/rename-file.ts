import { Component, Input, signal, WritableSignal } from '@angular/core';
import { PopupHeader } from '../../layout/popup-header/popup-header';
import { PopupFooter } from '../../layout/popup-footer/popup-footer';
import { FormInput } from '../../forms/form-input/form-input';
import { FormInputType } from '../../../../core/models/ui/enum';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AttachmentService } from '../../../../core/services/api/attachment.service';
import { ErrorService } from '../../../../core/services/error.service';

@Component({
	selector: 'app-rename-file',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './rename-file.html',
	styleUrl: './rename-file.scss',
})
export class RenameFile {
	@Input() attachmentId: string | null = null;
	@Input() currentName: string = '';

	form: FormGroup;
	isLoading: boolean = false;
	showFormError: boolean = false;

	FormInputType = FormInputType;
	getFormControlFromFormGroup = getFormControlFromFormGroup;

	constructor(
		private formBuilder: FormBuilder,
		private activeModal: NgbActiveModal,
		private attachmentService: AttachmentService,
		private errorService: ErrorService
	) {}

	ngOnInit() {
		if (!this.attachmentId) {
			this.activeModal.dismiss('No attachment ID provided');
			return;
		}

		this.setupForms();
	}

	setupForms() {
		this.form = this.formBuilder.group({
			newName: [this.currentName, [Validators.required]],
		});
	}

	onSave() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const newName = this.form.get('newName')?.value;

		this.attachmentService
			.renameAttachment(this.attachmentId!, newName)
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
