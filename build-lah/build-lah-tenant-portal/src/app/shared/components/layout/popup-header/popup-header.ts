import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-popup-header',
	imports: [],
	templateUrl: './popup-header.html',
	styleUrl: './popup-header.scss',
})
export class PopupHeader {
	@Input() title: string = 'Popup Title';
	@Input() isAlert: boolean = false;

	constructor(private activeModal: NgbActiveModal) {}

	onClose() {
		this.activeModal.close();
	}
}
