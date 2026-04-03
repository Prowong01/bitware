import { Component, Inject, Input, PLATFORM_ID } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { ActivityStatus, ActivityStatusDescription } from '../../../core/models/lead/enum';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { LeadService } from '../../../core/services/api/lead.service';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TenantService } from '../../../core/services/api/tenant.service';
import { forkJoin } from 'rxjs';
import { TenantDropdownModel } from '../../../core/models/tenant/tenant-model';
import {
	GetLeadActivityResponseModel,
	UpdateLeadActivityRequestModel,
} from '../../../core/models/lead/lead-model';
import { isPlatformBrowser } from '@angular/common';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-edit-lead-activity',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './edit-lead-activity.html',
	styleUrl: './edit-lead-activity.scss',
})
export class EditLeadActivity {
	// ==================== Inputs ====================
	@Input() leadActivityId: string;

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	showFormError: boolean = false;
	isLoading: boolean = false;
	activityDatePatchData: Date | null = null;
	activityTimePatchData: string | null = null;
	activityStatusPatchIndex: number | null = null;
	attendeesPatchData: DropdownMenuOption[] | null = null;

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

	constructor(
		private leadService: LeadService,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal,
		private formBuilder: FormBuilder,
		private tenantService: TenantService,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	// ==================== Lifecycle ====================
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
		const apiCalls = [
			this.tenantService.getTenantDropdown(),
			this.leadService.getLeadActivityById(this.leadActivityId),
		];

		forkJoin(apiCalls).subscribe({
			next: ([usersResult, leadActivityResult]) => {
				this.userDropdownOptions = (usersResult as TenantDropdownModel[]).map((user) => ({
					label: user.fullName,
					value: user.id,
				}));

				this.form.patchValue({
					activityName: (leadActivityResult as GetLeadActivityResponseModel).activityName,
					activityDate: new Date((leadActivityResult as GetLeadActivityResponseModel).followUpDate),
					activityTime: (leadActivityResult as GetLeadActivityResponseModel).followUpTime,
					status: (leadActivityResult as GetLeadActivityResponseModel).status,
					attendeeIds: (leadActivityResult as GetLeadActivityResponseModel).attendees.map(
						(attendee) => attendee.id
					),
					activityLocation: (leadActivityResult as GetLeadActivityResponseModel).activityLocation,
					activitySummaryLog: (leadActivityResult as GetLeadActivityResponseModel).notes,
				});

				this.activityDatePatchData = new Date(
					(leadActivityResult as GetLeadActivityResponseModel).followUpDate
				);
				this.activityTimePatchData = (
					leadActivityResult as GetLeadActivityResponseModel
				).followUpTime;
				this.activityStatusPatchIndex = this.activityStatusDropdownOptions.findIndex(
					(option) =>
						option.value.toString() ===
						(leadActivityResult as GetLeadActivityResponseModel).status.toString()
				);
				this.attendeesPatchData = this.userDropdownOptions.filter((option) =>
					(leadActivityResult as GetLeadActivityResponseModel).attendees
						.map((attendee) => attendee.id)
						.includes(option.value)
				);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Action Handlers ====================
	onEdit() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: UpdateLeadActivityRequestModel = {
			id: this.leadActivityId,
			activityName: this.form.get('activityName')?.value,
			status: this.form.get('status')?.value,
			followUpDate: this.form.get('activityDate')?.value,
			followUpTime: this.form.get('activityTime')?.value,
			attendeeIds: this.form.get('attendeeIds')?.value,
			activityLocation: this.form.get('activityLocation')?.value,
			notes: this.form.get('activitySummaryLog')?.value,
		};

		this.leadService
			.updateLeadActivityById(this.leadActivityId, model)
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

	onOpenDelete() {
		this.activeModal.close('delete');
	}
}
