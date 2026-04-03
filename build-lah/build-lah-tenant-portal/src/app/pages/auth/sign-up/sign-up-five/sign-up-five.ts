import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProductResponseModel } from '../../../../core/models/product/product-model';
import { SignUpStepFiveModel } from '../../../../core/models/auth/auth-model';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Country, State, City, ICountry, IState, ICity } from 'country-state-city';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { FormInput } from '../../../../shared/components/forms/form-input/form-input';
import { DropdownMenuOption } from '../../../../core/models/ui/dropdown-menu';
import { CommunicationService } from '../../../../core/services/communication.service';
import { Button } from '../../../../shared/components/ui-elements/button/button';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-sign-up-five',
	imports: [ReactiveFormsModule, FormInput, Button],
	templateUrl: './sign-up-five.html',
	styleUrl: './sign-up-five.scss',
})
export class SignUpFive {
	// ==================== Inputs ====================
	@Input() stepFourData: ProductResponseModel = {} as ProductResponseModel;
	@Input() isLoading: boolean = false;

	// ==================== Outputs ====================
	@Output() nextStep = new EventEmitter<SignUpStepFiveModel>();

	// ==================== Form ====================
	form: FormGroup;

	// ==================== UI State ====================
	showFormError: boolean = false;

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

	// ==================== Reassigned Variables ====================
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private formBuilder: FormBuilder,
		private communicationService: CommunicationService
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.form = this.formBuilder.group({
			address: ['', [Validators.required]],
			city: ['', [Validators.required]],
			state: ['', [Validators.required]],
			postcode: ['', [Validators.required]],
			country: ['', [Validators.required]],
		});

		this.communicationService.passIsProductSignUpPage(true);
	}

	ngOnDestroy(): void {
		this.communicationService.passIsProductSignUpPage(false);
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

	onSubmit() {
		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.nextStep.emit({
			address: this.form.get('address')?.value,
			city: this.form.get('city')?.value,
			state: this.form.get('state')?.value,
			postcode: this.form.get('postcode')?.value,
			country: this.form.get('country')?.value,
		} as SignUpStepFiveModel);
	}
}
