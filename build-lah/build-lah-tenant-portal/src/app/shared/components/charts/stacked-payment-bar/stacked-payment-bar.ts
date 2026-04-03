import { Component, Input, signal, WritableSignal } from '@angular/core';
import { StackedProgressbarModel } from '../../../../core/models/ui/stacked-progressbar';
import {
	NgbProgressbarModule,
	NgbProgressbarStacked,
	NgbPopover,
	NgbPopoverModule,
} from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-stacked-payment-bar',
	imports: [NgbProgressbarModule, NgbProgressbarStacked, NgbPopover, NgbPopoverModule],
	templateUrl: './stacked-payment-bar.html',
	styleUrl: './stacked-payment-bar.scss',
})
export class StackedPaymentBar {
	@Input() data: StackedProgressbarModel;
	@Input() height: string = '1.5rem';

	receivedPercentage: WritableSignal<number> = signal(0);
	duePercentage: WritableSignal<number> = signal(0);
	pendingPercentage: WritableSignal<number> = signal(0);

	constructor() {}

	ngOnChanges() {
		this.calculate();
	}

	calculate(): void {
		this.receivedPercentage.set((this.data.receivedAmount / this.data.totalAmount) * 100);
		this.duePercentage.set((this.data.dueAmount / this.data.totalAmount) * 100);
		this.pendingPercentage.set((this.data.pendingAmount / this.data.totalAmount) * 100);
	}
}
