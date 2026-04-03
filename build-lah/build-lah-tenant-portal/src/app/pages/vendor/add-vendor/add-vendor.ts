import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { VendorSupplierService } from '../../../core/services/api/vendor-supplier.service';
import { ErrorService } from '../../../core/services/error.service';
import { CreateVendorSupplierRequestModel } from '../../../core/models/vendor-supplier/vendor-supplier-model';
import { ThirdPartyType } from '../../../core/models/vendor-supplier/enum';
import { City, Country, ICity, ICountry, IState, State } from 'country-state-city';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { InventoryService } from '../../../core/services/api/inventory.service';
import { isPlatformBrowser } from '@angular/common';
import { PhoneNumberUtil } from 'google-libphonenumber';
import { BankDescription, FormInputType } from '../../../core/models/ui/enum';
import { FormValidators } from '../../../core/validators/form.validator';
import { PhonePattern } from '../../../core/constants/general.constants';

@Component({
	selector: 'app-add-vendor',
	imports: [PopupHeader, PopupFooter, ReactiveFormsModule, FormInput],
	templateUrl: './add-vendor.html',
	styleUrl: './add-vendor.scss',
})
export class AddVendor {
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
	categoriesDropdownOptions: DropdownMenuOption[] = [];
	banksDropdownOptions: DropdownMenuOption[] = Object.entries(BankDescription).map(
		([key, value]) => ({
			label: value,
			value: key,
		})
	);

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private formBuilder: FormBuilder,
		private activeModal: NgbActiveModal,
		private vendorService: VendorSupplierService,
		private errorService: ErrorService,
		private inventoryService: InventoryService,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.form = this.formBuilder.group(
			{
				contactPerson: ['', [Validators.required]],
				phoneNumber: ['', [Validators.required]],
				companyName: ['', [Validators.required]],
				description: [''],
				addressLine1: ['', [Validators.required]],
				addressLine2: [''],
				postalCode: ['', [Validators.required]],
				city: ['', [Validators.required]],
				state: ['', [Validators.required]],
				country: ['', [Validators.required]],
				bank: ['', [Validators.required]],
				accountNumber: ['', [Validators.required]],
				accountName: ['', [Validators.required]],
				remark: [''],
				categoryIds: [[], [Validators.required]],
			},
			{
				validators: [FormValidators.format('phoneNumber', PhonePattern)],
			}
		);

		if (isPlatformBrowser(this.platformId)) {
			this.getCategoriesDropdownOptions();
		}
	}

	// ==================== Data Fetching ====================
	getCategoriesDropdownOptions() {
		this.inventoryService.getAllInventoryCategories().subscribe({
			next: (result) => {
				this.categoriesDropdownOptions = result.map((category) => ({
					label: category.name,
					value: category.id,
				}));
			},
			error: (err) => {
				this.errorService.showError(err);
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

		const model: CreateVendorSupplierRequestModel = {
			type: ThirdPartyType.Vendor,
			contactPerson: this.form.get('contactPerson')?.value,
			countryCode: this.form.get('country')?.value,
			phoneNumber: this.form.get('phoneNumber')?.value,
			companyName: this.form.get('companyName')?.value,
			description: this.form.get('description')?.value,
			addressLine1: this.form.get('addressLine1')?.value,
			addressLine2: '',
			postalCode: this.form.get('postalCode')?.value,
			city: this.form.get('city')?.value,
			state: this.form.get('state')?.value,
			country: this.form.get('country')?.value,
			bank: this.form.get('bank')?.value,
			accountNumber: this.form.get('accountNumber')?.value,
			accountName: this.form.get('accountName')?.value,
			remarks: this.form.get('remark')?.value,
			categoryIds: this.form.get('categoryIds')?.value,
		};

		this.vendorService
			.createVendorSupplier(model)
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
