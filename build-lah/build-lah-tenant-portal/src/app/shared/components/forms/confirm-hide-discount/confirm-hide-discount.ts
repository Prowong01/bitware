import { Component } from '@angular/core';
import { PopupHeader } from '../../layout/popup-header/popup-header';
import { PopupFooter } from '../../layout/popup-footer/popup-footer';

@Component({
	selector: 'app-confirm-hide-discount',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './confirm-hide-discount.html',
	styleUrl: './confirm-hide-discount.scss',
})
export class ConfirmHideDiscount {}
