import { Component } from '@angular/core';
import { PopupHeader } from '../../layout/popup-header/popup-header';
import { PopupFooter } from '../../layout/popup-footer/popup-footer';

@Component({
	selector: 'app-confirm-hide-tax',
	imports: [PopupHeader, PopupFooter],
	templateUrl: './confirm-hide-tax.html',
	styleUrl: './confirm-hide-tax.scss',
})
export class ConfirmHideTax {}
