import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { LeadService } from '../../../core/services/api/lead.service';
import { ErrorService } from '../../../core/services/error.service';
import { CreateLeadRequestModel } from '../../../core/models/lead/lead-model';
import {
	LeadSource,
	LeadSourceDescription,
	LeadStatus,
	PropertyType,
	PropertyTypeDescription,
} from '../../../core/models/lead/enum';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { City, Country, ICity, ICountry, IState, State } from 'country-state-city';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FormValidators } from '../../../core/validators/form.validator';
import { ICPattern, PhonePattern } from '../../../core/constants/general.constants';
import { TenantService } from '../../../core/services/api/tenant.service';
import { isPlatformBrowser } from '@angular/common';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-add-lead',
	imports: [PopupHeader, PopupFooter, ReactiveFormsModule, FormInput],
	templateUrl: './add-lead.html',
	styleUrl: './add-lead.scss',
})
export class AddLead {
	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	showFormError: boolean = false;
	isLoading: boolean = false;

	// ==================== Dropdowns ====================
	countries: ICountry[] = Country.getAllCountries();
	formattedCountries: DropdownMenuOption[] = this.countries.map((country) => ({
		label: country.name,
		value: country.isoCode,
	}));
	states: IState[] = [];
	formattedStates: DropdownMenuOption[] = [];
	cities: ICity[] = [];
	formattedCities: DropdownMenuOption[] = [];
	leadSourceOptions: DropdownMenuOption[] = Object.entries(LeadSourceDescription).map(
		([key, value]) => {
			return {
				label: value,
				value: key,
			};
		}
	);
	propertyTypeOptions: DropdownMenuOption[] = Object.entries(PropertyTypeDescription).map(
		([key, value]) => {
			return {
				label: value,
				value: key,
			};
		}
	);
	userOptions: DropdownMenuOption[] = [];

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private formBuilder: FormBuilder,
		private activeModal: NgbActiveModal,
		private leadService: LeadService,
		private errorService: ErrorService,
		private tenantService: TenantService,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.form = this.formBuilder.group(
			{
				name: ['', [Validators.required]],
				ic: [''],
				contactNumber: ['', [Validators.required]],
				email: ['', [Validators.required, Validators.email]],
				source: [LeadSource.TextIn, [Validators.required]],
				budget: [0, [Validators.required, Validators.min(0)]],
				remarks: [''],
				propertyType: [PropertyType.Condominium, [Validators.required]],
				propertyName: ['', [Validators.required]],
				address: ['', [Validators.required]],
				country: ['', [Validators.required]],
				state: ['', [Validators.required]],
				city: ['', [Validators.required]],
				postalCode: ['', [Validators.required]],
				handlerId: ['', [Validators.required]],
			},
			{
				validators: [
					// FormValidators.format('ic', ICPattern),
					FormValidators.format('contactNumber', PhonePattern),
				],
			}
		);

		if (isPlatformBrowser(this.platformId)) {
			this.getUserDropdownOptions();
		}
	}

	// ==================== Data Fetching ====================
	getUserDropdownOptions() {
		this.tenantService.getTenantDropdown().subscribe({
			next: (data) => {
				this.userOptions = data.map((user) => ({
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
	selectCountry(countryCode: string) {
		if (!countryCode || countryCode === '') {
			this.states = [];
			this.formattedStates = [];
			this.cities = [];
			this.formattedCities = [];
			this.form.get('state')?.setValue('');
			this.form.get('city')?.setValue('');
			return;
		}

		this.states = State.getStatesOfCountry(countryCode);
		this.formattedStates = this.states.map((state) => ({
			label: state.name,
			value: state.isoCode,
		}));

		this.formattedCities = [];

		if (this.formattedStates.length === 0) {
			this.form.get('state')?.disable();
			this.form.get('city')?.disable();
		} else {
			this.form.get('state')?.enable();
			this.form.get('city')?.enable();
		}
	}

	selectState(stateCode: string) {
		if (!stateCode || stateCode === '') {
			this.cities = [];
			this.formattedCities = [];
			this.form.get('city')?.setValue('');
			return;
		}

		this.cities = City.getCitiesOfState(this.form.get('country')?.value, stateCode);

		this.formattedCities = this.cities.map((city) => ({
			label: city.name,
			value: city.name,
		}));

		if (this.formattedCities.length === 0) {
			this.form.get('city')?.disable();
		} else {
			this.form.get('city')?.enable();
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

		const model: CreateLeadRequestModel = {
			source: this.form.get('source')?.value,
			propertyType: this.form.get('propertyType')?.value,
			property: {
				propertyName: this.form.get('propertyName')?.value,
				address: this.form.get('address')?.value,
				country: this.form.get('country')?.value,
				state: this.form.get('state')?.value,
				city: this.form.get('city')?.value,
				postCode: this.form.get('postalCode')?.value,
			},
			budget: this.form.get('budget')?.value,
			status: LeadStatus.AwaitingMeeting,
			remark: this.form.get('remarks')?.value,
			handlerId: this.form.get('handlerId')?.value,
			client: {
				name: this.form.get('name')?.value,
				ic: this.form.get('ic')?.value,
				countryCode: this.form.get('country')?.value,
				phoneNumber: this.form.get('contactNumber')?.value,
				email: this.form.get('email')?.value,
			},
		};

		this.leadService
			.createLead(model)
			.subscribe({
				next: (response) => {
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
