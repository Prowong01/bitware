import { Injectable } from '@angular/core';
import { PopupService } from '../../shared/services/popup.service';
import { NgbActiveModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Injectable({
	providedIn: 'root',
})
export class ErrorService {
	constructor(private popupService: PopupService) {}

	showError(error: any): NgbModalRef {
		console.log(error);
		if (!error || !error.message) {
			error = { message: 'An unknown error occurred' };
		}

		return this.popupService.open(
			{
				title: 'Error',
				message: error.message,
				isAlert: true,
			},
			{
				size: 'md',
			}
		);
	}

	extractErrorMessage(error: any): string {
		if (error && error.message) {
			return error.message;
		}
		return 'An unknown error occurred';
	}
}

export const scrollToFirstError = (form: HTMLFormElement) => {
	const firstElementWithError: HTMLElement = form.querySelector('.ng-invalid');

	const containerElement = firstElementWithError?.closest('.form-field');

	if (containerElement) {
		containerElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
	}
};
