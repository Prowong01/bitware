import { ChangeDetectorRef, Component, Inject, Input, PLATFORM_ID } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InventoryService } from '../../../core/services/api/inventory.service';
import { ErrorService } from '../../../core/services/error.service';
import { VendorSupplierService } from '../../../core/services/api/vendor-supplier.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { isPlatformBrowser } from '@angular/common';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { City, Country, ICity, ICountry, IState, State } from 'country-state-city';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { UpdateVendorSupplierRequestModel } from '../../../core/models/vendor-supplier/vendor-supplier-model';
import { ThirdPartyType } from '../../../core/models/vendor-supplier/enum';
import { BankDescription, FormInputType } from '../../../core/models/ui/enum';
import { Subscription } from 'rxjs';

@Component({
	selector: 'app-edit-vendor',
	imports: [PopupHeader, PopupFooter, ReactiveFormsModule, FormInput],
	templateUrl: './edit-vendor.html',
	styleUrl: './edit-vendor.scss',
})
export class EditVendor {
	// ==================== Inputs ====================
	@Input() vendorId: string;

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	showFormError: boolean = false;
	isLoading: boolean = false;
	countryPatchIndex: number | null = null;
	statePatchIndex: number | null = null;
	cityPatchIndex: number | null = null;
	bankPatchIndex: number | null = null;
	categoriesPatchData: DropdownMenuOption[] | null = null;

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

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private inventoryService: InventoryService,
		private errorService: ErrorService,
		private vendorService: VendorSupplierService,
		private activeModal: NgbActiveModal,
		private formBuilder: FormBuilder,
		private cdr: ChangeDetectorRef,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.form = this.formBuilder.group({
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
		});

		if (isPlatformBrowser(this.platformId)) {
			this.getCategoriesDropdownOptions();
		}
	}

	ngOnDestroy() {
		this.dataSubscription?.unsubscribe();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		if (!this.vendorId) return;
		this.dataSubscription?.unsubscribe();

		this.dataSubscription = this.vendorService.getVendorSupplierById(this.vendorId).subscribe({
			next: (res) => {
				this.states = State.getStatesOfCountry(res.country);
				this.cities = City.getCitiesOfState(res.country, res.state);
				this.formattedStates = this.states.map((state) => ({
					label: state.name,
					value: state.isoCode,
				}));
				this.formattedCities = this.cities.map((city) => ({
					label: city.name,
					value: city.name,
				}));

				this.form.patchValue({
					contactPerson: res.contactPerson,
					phoneNumber: res.phoneNumber,
					companyName: res.companyName,
					description: res.description,
					addressLine1: res.addressLine1,
					addressLine2: res.addressLine2,
					postalCode: res.postalCode,
					city: res.city,
					state: res.state,
					country: res.country,
					bank: res.bank,
					accountNumber: res.accountNumber,
					accountName: res.accountName,
					remark: res.remarks,
					categoryIds: res.categories.map((category) => category.id),
				});

				this.countryPatchIndex = this.formattedCountries.findIndex(
					(country) => country.value.toString() === res.country.toString()
				);

				this.statePatchIndex = this.formattedStates.findIndex(
					(state) => state.value.toString() === res.state.toString()
				);

				this.cityPatchIndex = this.formattedCities.findIndex(
					(city) => city.value.toString() === res.city.toString()
				);

				this.bankPatchIndex = this.banksDropdownOptions.findIndex(
					(bank) => bank.value.toString() === res.bank.toString()
				);

				this.categoriesPatchData = this.categoriesDropdownOptions.filter((category) => {
					return res.categories.some((cat) => cat.id.toString() === category.value.toString());
				});
			},
			error: (err) => {
				this.errorService.showError(err);
			},
		});
	}

	getCategoriesDropdownOptions() {
		this.inventoryService.getAllInventoryCategories().subscribe({
			next: (result) => {
				this.categoriesDropdownOptions = result.map((category) => ({
					label: category.name,
					value: category.id,
				}));

				this.fetchData();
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

	onOpenDelete() {
		this.activeModal.close('delete');
	}

	onEdit() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const model: UpdateVendorSupplierRequestModel = {
			id: this.vendorId,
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
			.updateVendorSupplierById(this.vendorId, model)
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
