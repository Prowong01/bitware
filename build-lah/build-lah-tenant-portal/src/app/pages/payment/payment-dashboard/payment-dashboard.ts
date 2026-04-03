import { Component, Input, signal, WritableSignal } from '@angular/core';
import { DoughnutChart } from '../../../shared/components/charts/doughnut-chart/doughnut-chart';
import { DoughnutChartData } from '../../../core/models/ui/doughnut-chart-data';
import { StackedProgressbarModel } from '../../../core/models/ui/stacked-progressbar';
import { StackedPaymentBar } from '../../../shared/components/charts/stacked-payment-bar/stacked-payment-bar';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ErrorService } from '../../../core/services/error.service';
import { Subscription } from 'rxjs';
import { StorageService } from '../../../core/services/storage.service';
import { AccountService } from '../../../core/services/api/account.service';
import { AuthService } from '../../../core/services/api/auth.service';
import { PortfolioDashboardResponseModel } from '../../../core/models/payment/payment-model';
import { Tag } from '../../../shared/components/data-display/tag/tag';
import { TagColor } from '../../../core/models/ui/enum';
import { RouterLink } from '@angular/router';

@Component({
	selector: 'app-payment-dashboard',
	imports: [DoughnutChart, StackedPaymentBar, Tag, RouterLink],
	templateUrl: './payment-dashboard.html',
	styleUrl: './payment-dashboard.scss',
})
export class PaymentDashboard {
	// ==================== Inputs ====================
	@Input() selectedUserId: string | null = null;
	@Input() isAdmin: boolean = false;

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;

	// ==================== Data & State ====================
	data: WritableSignal<PortfolioDashboardResponseModel> = signal(
		{} as PortfolioDashboardResponseModel
	);
	stackedBarData: StackedProgressbarModel = {} as StackedProgressbarModel;
	charts: DoughnutChartData[] = [];
	totalContractValue: WritableSignal<number> = signal(0);

	// ==================== Constants ====================
	TagColor = TagColor;

	// ==================== Lifecycle ====================
	constructor(
		private errorService: ErrorService,
		private paymentService: PaymentService,
		private storageService: StorageService
	) {}

	ngOnDestroy() {
		this.dataSubscription?.unsubscribe();
	}

	ngOnChanges() {
		this.fetchData();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.dataSubscription?.unsubscribe();

		let api: any;

		if (this.isAdmin && this.selectedUserId && this.selectedUserId !== this.storageService.userId) {
			api = this.paymentService.getPortfolioDashboardForUser(this.selectedUserId);
		} else {
			api = this.paymentService.getPortfolioDashboard();
		}

		this.dataSubscription = api.subscribe({
			next: (response: PortfolioDashboardResponseModel) => {
				this.data.set(response);
				this.preprocessingData();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Private Helper Methods ====================
	preprocessingData() {
		this.totalContractValue.set(
			this.data().projects.reduce((sum, project) => {
				return sum + project.totalContractValue;
			}, 0)
		);

		this.stackedBarData = {
			totalAmount: this.data().totalContractValue || 0,
			receivedAmount: this.data().totalPaymentReceived || 0,
			dueAmount: this.data().totalNextPayment || 0,
			pendingAmount: this.data().totalPaymentNotDue || 0,
		};

		this.charts = this.data().projects.map((project) => {
			return {
				labels: ['Payment Received', 'Next Payment', 'Payment Not Due'],
				datasets: [
					{
						data: [project.paymentReceived, project.nextPayment, project.paymentNotDue],
						backgroundColor: ['#6ED388', '#CF1322', '#FFAF4D'],
					},
				],
			};
		});
	}
}
