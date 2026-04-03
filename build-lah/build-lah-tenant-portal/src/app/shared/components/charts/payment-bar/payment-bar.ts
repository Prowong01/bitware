import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { NgbProgressbarModule } from '@ng-bootstrap/ng-bootstrap';
import { PercentagePipe } from '../../../../core/pipes/percentage-pipe';

@Component({
	selector: 'app-payment-bar',
	imports: [CurrencyPipe, CommonModule, NgbProgressbarModule, PercentagePipe],
	templateUrl: './payment-bar.html',
	styleUrl: './payment-bar.scss',
})
export class PaymentBar {
	@Input() title: string = 'Payment Title';
	@Input() currentAmount: number = 0;
	@Input() totalAmount: number = 1000;
	@Input() colorScheme: 'light' | 'dark' = 'light';
	@ViewChild('percentage') percentage: ElementRef<HTMLSpanElement>;

	ngAfterViewInit() {
		const width = this.percentage.nativeElement.offsetWidth;
		this.percentage.nativeElement.style.marginLeft = `calc(${this.getValue()}% - ${width / 2}px)`;
	}

	getValue(): number {
		return (this.currentAmount / this.totalAmount) * 100;
	}

	getPercentage(): number {
		return this.currentAmount / this.totalAmount;
	}
}
