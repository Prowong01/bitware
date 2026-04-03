import { FormControl, FormGroup } from '@angular/forms';

export const getFormControlFromFormGroup = (form: FormGroup, controlName: string) => {
	return form.get(controlName) as FormControl;
};
