import { Component, Inject, Input, PLATFORM_ID, signal, WritableSignal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LeadService } from '../../../core/services/api/lead.service';
import { ErrorService } from '../../../core/services/error.service';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { CreateLeadActivityRequestModel } from '../../../core/models/lead/lead-model';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ActivityStatus, ActivityStatusDescription } from '../../../core/models/lead/enum';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { TenantService } from '../../../core/services/api/tenant.service';
import { isPlatformBrowser } from '@angular/common';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-add-lead-activity',
	imports: [ReactiveFormsModule, PopupHeader, PopupFooter, FormInput],
	templateUrl: './add-lead-activity.html',
	styleUrl: './add-lead-activity.scss',
})
export class AddLeadActivity {
	// ==================== Inputs ====================
	@Input() leadId: string;

	// ==================== Form ====================
	form: FormGroup;
	showFormError: boolean = false;
	isLoading: boolean = false;

	// ==================== Dropdowns ====================
	activityStatusDropdownOptions: DropdownMenuOption[] = Object.entries(
		ActivityStatusDescription
	).map(([key, value]) => {
		return {
			label: value,
			value: key,
		};
	});
	userDropdownOptions: DropdownMenuOption[] = [];

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	// ==================== Lifecycle ====================
	constructor(
		private leadService: LeadService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal,
		private formBuilder: FormBuilder,
		private tenantService: TenantService,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	ngOnInit() {
		this.form = this.formBuilder.group({
			activityName: ['', [Validators.required]],
			activityDate: [new Date(), [Validators.required]],
			activityTime: ['', [Validators.required]],
			status: [ActivityStatus.InProgress, [Validators.required]],
			attendeeIds: [[], [Validators.required]],
			activityLocation: ['', [Validators.required]],
			activitySummaryLog: ['', [Validators.required]],
		});

		if (isPlatformBrowser(this.platformId)) {
			this.fetchData();
		}
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.tenantService.getTenantDropdown().subscribe({
			next: (result) => {
				this.userDropdownOptions = result.map((user) => ({
					label: user.fullName,
					value: user.id,
				}));
			},
			error: (error) => {
				this.errorService.showError(error);
			},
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

		const model: CreateLeadActivityRequestModel = {
			activityName: this.form.get('activityName')?.value,
			activityDate: this.form.get('activityDate')?.value,
			activityTime: this.form.get('activityTime')?.value,
			status: this.form.get('status')?.value,
			attendeeIds: this.form.get('attendeeIds')?.value,
			activityLocation: this.form.get('activityLocation')?.value,
			activitySummaryLog: this.form.get('activitySummaryLog')?.value,
		};

		this.leadService
			.createLeadActivity(this.leadId, model)
			.subscribe({
				next: (result) => {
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
