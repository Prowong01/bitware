import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
	selector: 'app-validation-error-message',
	imports: [],
	templateUrl: './validation-error-message.html',
	styleUrl: './validation-error-message.scss',
})
export class ValidationErrorMessage {
	@Input() control: FormControl = new FormControl();
	@Input() showFormError = false;

	constructor() {}

	ngOnInit(): void {}
}
