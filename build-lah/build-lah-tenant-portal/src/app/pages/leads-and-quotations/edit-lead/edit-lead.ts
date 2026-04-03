import { Component, Inject, Input, PLATFORM_ID } from '@angular/core';
import { GetLeadResponseModel, UpdateLeadRequestModel } from '../../../core/models/lead/lead-model';
import {
	LeadSource,
	LeadSourceDescription,
	LeadStatus,
	PropertyType,
	PropertyTypeDescription,
} from '../../../core/models/lead/enum';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { City, Country, ICity, ICountry, IState, State } from 'country-state-city';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { LeadService } from '../../../core/services/api/lead.service';
import { TenantService } from '../../../core/services/api/tenant.service';
import { FormValidators } from '../../../core/validators/form.validator';
import { ICPattern, PhonePattern } from '../../../core/constants/general.constants';
import { isPlatformBrowser } from '@angular/common';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { Subscription } from 'rxjs';
import { FormInputType } from '../../../core/models/ui/enum';

@Component({
	selector: 'app-edit-lead',
	imports: [PopupHeader, ReactiveFormsModule, FormInput, PopupFooter],
	templateUrl: './edit-lead.html',
	styleUrl: './edit-lead.scss',
})
export class EditLead {
	// ==================== Inputs ====================
	@Input() leadId: string;

	// ==================== Data & State / Data Maps ====================
	data: GetLeadResponseModel;

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	showFormError: boolean = false;
	isLoading: boolean = false;
	countryPatchIndex: number | null = null;
	statePatchIndex: number | null = null;
	cityPatchIndex: number | null = null;
	leadSourcePatchIndex: number | null = null;
	propertyTypePatchIndex: number | null = null;
	userPatchIndex: number | null = null;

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

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;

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
				ic: ['', [Validators.required]],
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
					FormValidators.format('ic', ICPattern),
					FormValidators.format('contactNumber', PhonePattern),
				],
			}
		);

		if (isPlatformBrowser(this.platformId)) {
			this.getUserDropdownOptions();
		}
	}

	ngOnDestroy() {
		this.dataSubscription?.unsubscribe();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		if (!this.leadId) return;
		this.dataSubscription?.unsubscribe();

		this.dataSubscription = this.leadService.getLeadById(this.leadId).subscribe({
			next: (res) => {
				this.data = res;

				this.states = State.getStatesOfCountry(res.property.country);
				this.cities = City.getCitiesOfState(res.property.country, res.property.state);
				this.formattedStates = this.states.map((state) => ({
					label: state.name,
					value: state.isoCode,
				}));
				this.formattedCities = this.cities.map((city) => ({
					label: city.name,
					value: city.name,
				}));

				this.form.patchValue({
					name: res.client.name,
					ic: res.client.ic,
					contactNumber: res.client.phoneNumber,
					email: res.client.email,
					source: res.source,
					propertyType: res.propertyType,
					propertyName: res.property.propertyName,
					address: res.property.address,
					country: res.property.country,
					state: res.property.state,
					city: res.property.city,
					postalCode: res.property.postCode,
					budget: res.budget,
					remarks: res.remark,
					handlerId: res.handler.id,
				});

				this.countryPatchIndex = this.formattedCountries.findIndex(
					(country) => country.value.toString() === res.property.country.toString()
				);

				this.statePatchIndex = this.formattedStates.findIndex(
					(state) => state.value.toString() === res.property.state.toString()
				);

				this.cityPatchIndex = this.formattedCities.findIndex(
					(city) => city.value.toString() === res.property.city.toString()
				);

				this.leadSourcePatchIndex = this.leadSourceOptions.findIndex(
					(option) => option.value.toString() === res.source.toString()
				);

				this.propertyTypePatchIndex = this.propertyTypeOptions.findIndex(
					(option) => option.value.toString() === res.propertyType.toString()
				);

				this.userPatchIndex = this.userOptions.findIndex(
					(option) => option.value.toString() === res.handler.id.toString()
				);
			},
		});
	}

	getUserDropdownOptions() {
		this.tenantService.getTenantDropdown().subscribe({
			next: (data) => {
				this.userOptions = data.map((user) => ({
					label: user.fullName,
					value: user.id,
				}));

				this.fetchData();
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

	onEdit() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: UpdateLeadRequestModel = {
			id: this.leadId,
			source: this.form.get('source')?.value,
			propertyType: this.form.get('propertyType')?.value,
			property: {
				id: this.data.property.id,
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
				id: this.data.client.id,
				name: this.form.get('name')?.value,
				ic: this.form.get('ic')?.value,
				countryCode: this.form.get('country')?.value,
				phoneNumber: this.form.get('contactNumber')?.value,
				email: this.form.get('email')?.value,
			},
		};

		this.leadService
			.updateLeadById(this.leadId, model)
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

	onOpenDelete() {
		this.activeModal.close('delete');
	}
}
