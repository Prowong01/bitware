import { Injectable } from '@angular/core';
import { NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';

@Injectable({
	providedIn: 'root',
})
export class OffcanvasService {
	constructor(private offcanvasService: NgbOffcanvas) {}
	open(component: any) {
		return this.offcanvasService.open(component, {
			position: 'end',
			panelClass: 'wide-offcanvas',
		});
	}
}
