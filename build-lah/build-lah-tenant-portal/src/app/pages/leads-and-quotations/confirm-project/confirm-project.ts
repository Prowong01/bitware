import { Component, Input } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { FormInputType } from '../../../core/models/ui/enum';
import { GetQuotationListingResponseModel } from '../../../core/models/project/project-model';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { QuotationStatus } from '../../../core/models/project/enum';

@Component({
	selector: 'app-confirm-project',
	imports: [PopupHeader, PopupFooter, ReactiveFormsModule, FormInput],
	templateUrl: './confirm-project.html',
	styleUrl: './confirm-project.scss',
})
export class ConfirmProject {
	@Input() quotationList: GetQuotationListingResponseModel[] = [];
	form: FormGroup;
	isLoading = false;
	showFormError = false;
	quotationOptions: DropdownMenuOption[] = [];

	FormInputType = FormInputType;
	getFormControlFromFormGroup = getFormControlFromFormGroup;

	constructor(
		private projectService: ProjectService,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private activeModal: NgbActiveModal
	) {}

	ngOnInit() {
		this.form = this.formBuilder.group({
			quotationId: ['', [Validators.required]],
		});

		this.quotationOptions = this.quotationList
			.filter((quotation) => quotation.status === QuotationStatus.Submitted)
			.map((quotation) => ({
				label: quotation.quotationCode,
				value: quotation.id,
			}));
	}

	ngOnChanges() {
		this.quotationOptions = this.quotationList
			.filter((quotation) => quotation.status === QuotationStatus.Submitted)
			.map((quotation) => ({
				label: quotation.quotationCode,
				value: quotation.id,
			}));
	}

	onCreate() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		this.projectService
			.confirmProject(this.form.get('quotationId')?.value)
			.subscribe({
				next: (response) => {
					this.activeModal.close(response);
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
