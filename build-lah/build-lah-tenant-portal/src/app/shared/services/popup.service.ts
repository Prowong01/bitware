import { Injectable } from '@angular/core';
import { NgbModal, NgbModalOptions, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PopupBaseDataModel } from '../../core/models/ui/popup';
import { Popup } from '../components/layout/popup/popup';

@Injectable({
	providedIn: 'root',
})
export class PopupService {
	private lastModalRef?: NgbModalRef;

	private defaultPopupOptions: NgbModalOptions = {
		backdrop: true,
		centered: true,
		keyboard: false,
		size: 'lg',
	};

	constructor(private modalService: NgbModal) {}

	open(data: PopupBaseDataModel, modalOptions?: NgbModalOptions): NgbModalRef {
		if (this.lastModalRef) {
			this.lastModalRef.close();
		}
		const options = { ...this.defaultPopupOptions, ...modalOptions };
		const popup = this.modalService.open(Popup, options);
		popup.componentInstance.data = data;
		this.lastModalRef = popup;
		return popup;
	}

	openCustom(component: any, modalOptions?: NgbModalOptions): NgbModalRef {
		if (this.lastModalRef) {
			this.lastModalRef.close();
		}
		const options = { ...this.defaultPopupOptions, ...modalOptions };
		const popup = this.modalService.open(component, options);
		this.lastModalRef = popup;
		return popup;
	}

	openLoading(modalOptions?: NgbModalOptions): NgbModalRef {
		if (this.lastModalRef) {
			this.lastModalRef.close();
		}

		const options = { ...this.defaultPopupOptions, size: 'sm', ...modalOptions };
		const popup = this.modalService.open(Popup, options);
		popup.componentInstance.isLoading = true;
		this.lastModalRef = popup;
		return popup;
	}
}
