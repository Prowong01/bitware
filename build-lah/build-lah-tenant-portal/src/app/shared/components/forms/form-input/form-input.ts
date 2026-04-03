import {
	Component,
	ElementRef,
	EventEmitter,
	Input,
	Output,
	signal,
	ViewChild,
	WritableSignal,
} from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ValidationErrorMessage } from '../validation-error-message/validation-error-message';
import { DropdownMenu } from '../dropdown-menu/dropdown-menu';
import { DropdownMenuOption } from '../../../../core/models/ui/dropdown-menu';
import { Button } from '../../ui-elements/button/button';
import { FileSizePipe } from '../../../../core/pipes/file-size-pipe';
import { MultiSelectDropdownMenu } from '../multi-select-dropdown-menu/multi-select-dropdown-menu';
import { Datepicker } from '../datepicker/datepicker';
import { Timepicker } from '../timepicker/timepicker';
import { InputDropdown } from '../input-dropdown/input-dropdown';
import { AttachmentResponseModel } from '../../../../core/models/attachment/attachment-model';
import {
	AllFileFormat,
	MaxBulkUploadFiles,
	MaxBulkUploadFileSize,
	MaxUploadFileSize,
} from '../../../../core/constants/general.constants';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-form-input',
	imports: [
		ValidationErrorMessage,
		FormsModule,
		ReactiveFormsModule,
		DropdownMenu,
		Button,
		FileSizePipe,
		MultiSelectDropdownMenu,
		Datepicker,
		Timepicker,
		InputDropdown,
	],
	templateUrl: './form-input.html',
	styleUrl: './form-input.scss',
})
export class FormInput {
	@Input() label: string = 'Label';
	@Input() placeholder: string = 'Placeholder';
	@Input() showFormError: boolean = false;
	@Input() customFormControl: FormControl;
	@Input() customFormControlName: string = '';
	@Input() type: FormInputType = FormInputType.Text;
	@Input() withLabel: boolean = true;
	@Input() required: boolean = false;
	@Input() dropdownOptions: DropdownMenuOption[] = [];
	@Input() multipleFile: boolean = false;
	@Input() acceptedFileTypes: string = AllFileFormat.join(',');
	@Output() select = new EventEmitter<any>();
	@Input() patchIndex: number | null = null;
	@Input() patchData: DropdownMenuOption[] | null = null;
	@Input() patchDate: Date | null = null;
	@Input() patchTime: string | null = null;
	@Input() isRoundedFull: boolean = false;
	@Input() withPlaceholder: boolean = true;
	@Input() nonWhiteBackground: boolean = false; // form field container background is not white
	@Input() isPassValue: boolean = true;
	@Input() displayValue: string = '';
	@Input() existingFiles: AttachmentResponseModel[] = [];
	@Input() allowReset: boolean = false;
	@ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;

	showPassword: WritableSignal<boolean> = signal(false);

	setShowPassword(setting: boolean) {
		this.showPassword.set(setting);
	}

	selectItem(item: any) {
		if (this.type !== 'input-select') {
			this.customFormControl.setValue(item);
		}

		this.select.emit(item);
	}

	selectDate(date: Date) {
		this.customFormControl.setValue(date);
	}

	selectTime(time: string) {
		this.customFormControl.setValue(time);
	}

	onFileChange(event) {
		if (this.multipleFile) {
			const files: FileList = event.target.files;
			const existingFiles = this.customFormControl.value || [];
			this.customFormControl.setValue([
				...existingFiles,
				...Array.from(files).filter(
					(file) => !existingFiles.some((f: File) => f.name === file.name)
				),
			]);
		} else {
			this.existingFiles = [];
			const file: File = event.target.files[0];
			this.customFormControl.setValue(file);
		}

		this.checkFileSize();
	}

	checkFileSize() {
		const maxSize = this.multipleFile ? MaxBulkUploadFileSize : MaxUploadFileSize;
		const maxFile = this.multipleFile ? MaxBulkUploadFiles : 1;
		let size = 0;
		let fileCount = 0;

		for (let i = 0; i < this.customFormControl.value.length; i++) {
			size += this.customFormControl.value[i].size;
			fileCount += 1;
		}

		if (size > maxSize) {
			this.customFormControl.setErrors({ maxFileSize: true });
			return;
		} else {
			this.customFormControl.setErrors(null);
		}

		if (fileCount > maxFile) {
			this.customFormControl.setErrors({ maxFileCount: true });
			return;
		} else {
			this.customFormControl.setErrors(null);
		}
	}

	removeFile(index: number) {
		const existingFiles = this.customFormControl.value || [];
		existingFiles.splice(index, 1);
		this.customFormControl.setValue(existingFiles);
		this.checkFileSize();
	}

	removeExistingFile(index: number) {
		this.existingFiles.splice(index, 1);
	}

	removeSingleFile() {
		this.existingFiles = [];
		this.customFormControl.setValue(null);
		this.fileInput.nativeElement.value = '';
	}
}
