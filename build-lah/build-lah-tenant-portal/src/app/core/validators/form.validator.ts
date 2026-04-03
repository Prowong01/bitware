import {
	AbstractControl,
	Form,
	FormArray,
	FormGroup,
	UntypedFormControl,
	UntypedFormGroup,
	ValidationErrors,
	ValidatorFn,
} from '@angular/forms';
import { PhoneNumberUtil } from 'google-libphonenumber';
import { BlankSpacePattern, TwoDecimalPercentagePattern } from '../constants/general.constants';

export class FormValidators {
	static format(controlName: string, format: RegExp): ValidatorFn {
		return (group: AbstractControl): ValidationErrors | null => {
			const control = group.get(controlName);
			if (!control) {
				return { controlNotFound: true };
			}

			const errorKey = controlName + 'InvalidFormat';

			let error = control.errors;
			if (!error?.['required'] && !format.test(control.value)) {
				error = {};
				error[errorKey] = true;
			}
			control.setErrors(error);
			return error;
		};
	}

	static match(controlName: string, matchingControlName: string): ValidatorFn {
		return (group: AbstractControl): ValidationErrors | null => {
			const control = group.get(controlName);
			const matchingControl = group.get(matchingControlName);
			if (!control || !matchingControl) {
				return { controlNotFound: true };
			}
			const error = control.value === matchingControl.value ? null : { notMatching: true };
			matchingControl.setErrors(error);
			return error;
		};
	}

	// ? Pass country code in implemented class to support multiple region phone numbers.
	static countryCode(controlName: string, countryCodeControlName: string): ValidatorFn {
		return (group: AbstractControl): ValidationErrors | null => {
			const control = group.get(controlName);
			if (!control) {
				return { controlNotFound: true };
			}

			const countryCodeControl = group.get(countryCodeControlName);
			if (!countryCodeControl) {
				return { controlNotFound: true };
			}

			if (control?.errors?.['required']) {
				return control.errors;
			}

			let countryCodeArray = countryCodeControl.value.toString().split('-');
			let countryCode = countryCodeArray[2];

			const phoneNumberUtil = PhoneNumberUtil.getInstance();
			let validNumber = false;
			try {
				const parsedPhoneUtil = phoneNumberUtil.parse(control.value.toString(), countryCode);
				validNumber = phoneNumberUtil.isValidNumberForRegion(parsedPhoneUtil, countryCode);
			} catch (e) {}
			const error = validNumber ? null : { phoneInvalidFormat: true };
			control.setErrors(error);
			return error;
		};
	}

	// static requireCheckboxesToBeCheckedValidator(minRequired = 1): ValidatorFn {
	//     return function validate(formGroup: FormGroup) {
	//         let checked = 0;

	//         Object.keys(formGroup.controls).forEach(key => {
	//             const control = formGroup.controls[key];

	//             if (control.value === true || control.value == false) {
	//                 checked++;
	//             }
	//         });

	//         if (checked < minRequired) {
	//             return {
	//                 requireCheckboxToBeChecked: true,
	//             };
	//         }

	//         return null;
	//     };
	// }

	static currencyFormat(): ValidationErrors {
		return (control: AbstractControl): ValidationErrors | null => {
			const errorKey = 'InvalidNumericWithCurrencyFormat';
			let error: any = {};

			if (!control) {
				return { controlNotFound: true };
			}

			const pattern = /^(\d+|\d{1,3}(,\d{3})*)(\.\d{2})?$/;

			if (control.value && !pattern.test(control.value)) {
				error[errorKey] = true;
			}

			control.setErrors(error);
			return error;
		};
	}

	// static currencyFormatAllowNegative(): ValidationErrors {
	//     return (control: AbstractControl): ValidationErrors | null => {
	//         const errorKey = 'InvalidCurrencyFormatWithNegative';
	//         let error: any = {};

	//         if (!control) {
	//             return { controlNotFound: true };
	//         }

	//         const pattern = /^(?:-)?(\d+|\d{1,3}(,\d{3})*)(\.\d{2})?$/;

	//         if (control.value && !pattern.test(control.value)) {
	//             error[errorKey] = true;
	//         }
	//     }
	// }
}

// export function trimValues(form: UntypedFormGroup) {
//     Object.keys(form.controls).forEach((key) => {
//         if (
//             form.get(key).value &&
//             typeof form.get(key).value == 'string'
//         ) {
//             form.get(key).setValue(form.get(key).value.trim());
//         }

//         if (form.get(key) instanceof FormArray) {
//             let formArray = form.get(key) as FormArray;
//             trimFormArrayValues(formArray);
//         }
//     })
// }

// export function trimFormArrayValues(formArray: FormArray) {
//     formArray.controls.forEach((control:UntypedFormGroup) => {
//         Object.keys(control.controls).forEach((index) => {
//             if (control.controls[index] instanceof FormArray) {
//                 trimFormArrayValues(control.controls[index] as FormArray);
//             } else if (typeof control.controls[index].value == 'string') {
//                 control.controls[index].setValue(control.controls[index].value.trim());
//             }
//         });
//     });
// }

export function percentageValidator(control: AbstractControl) {
	const value = control.value;
	if (!value) {
		return null;
	}

	const pattern = TwoDecimalPercentagePattern;
	return pattern.test(value) ? null : { percentageInvalidFormat: true };
}

export function moreThanZeroIfNotNullValidator(control: AbstractControl): ValidationErrors | null {
	const value = control.value;

	if (!value) {
		return null;
	}

	if (value <= 0) {
		return { notNullAndIsZero: true };
	}

	return null;
}
