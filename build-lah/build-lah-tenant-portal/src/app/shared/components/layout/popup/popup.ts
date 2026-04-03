import { Component, Input } from '@angular/core';
import { PopupBaseDataModel } from '../../../../core/models/ui/popup';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Button } from '../../ui-elements/button/button';
import { PopupHeader } from '../popup-header/popup-header';
import { PopupFooter } from '../popup-footer/popup-footer';

@Component({
	selector: 'app-popup',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './popup.html',
	styleUrl: './popup.scss',
})
export class Popup {
	@Input() data: PopupBaseDataModel = {
		title: '',
		message: '',
		okayLabel: 'OK',
		cancelLabel: 'Cancel',
		isAlert: false,
		isConfirm: false,
		isLoading: false,
	} as PopupBaseDataModel;

	constructor(protected activeModal: NgbActiveModal) {}

	onClose(message?: any) {
		this.activeModal.close(message);
	}
}
