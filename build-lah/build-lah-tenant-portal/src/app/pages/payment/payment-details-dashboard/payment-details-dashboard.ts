import { Component, Input, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { StackedPaymentBar } from '../../../shared/components/charts/stacked-payment-bar/stacked-payment-bar';
import { ProjectService } from '../../../core/services/api/project.service';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ErrorService } from '../../../core/services/error.service';
import { ProjectPaymentDashboardResponseModel } from '../../../core/models/payment/payment-model';
import { Tag } from '../../../shared/components/data-display/tag/tag';
import { MetaData } from '../../../shared/components/data-display/meta-data/meta-data';
import { MetaDataDetails } from '../../../core/models/ui/meta-data';
import { TableColumnType, TagColor } from '../../../core/models/ui/enum';
import { ProjectDetailResponseModel } from '../../../core/models/project/project-model';
import {
	VarianceStatus,
	VarianceStatusColorMapping,
	VarianceStatusDescription,
} from '../../../core/models/project/enum';
import { HalfDoughnutChart } from '../../../shared/components/charts/half-doughnut-chart/half-doughnut-chart';
import { DoughnutChartData } from '../../../core/models/ui/doughnut-chart-data';
import { ProgressBar } from '../../../shared/components/charts/progress-bar/progress-bar';

@Component({
	selector: 'app-payment-details-dashboard',
	imports: [Button, StackedPaymentBar, MetaData, Tag, HalfDoughnutChart, ProgressBar],
	templateUrl: './payment-details-dashboard.html',
	styleUrl: './payment-details-dashboard.scss',
})
export class PaymentDetailsDashboard {
	// ==================== Inputs ====================
	@Input() projectId: string | null = null;
	@Input() project: ProjectDetailResponseModel | null = null;

	// ==================== Subscriptions ====================
	dataSubscription: Subscription;

	// ==================== Data & State ====================
	data: WritableSignal<ProjectPaymentDashboardResponseModel | null> = signal(null);
	metaData: MetaDataDetails[] = [];
	projectMarginChartData: DoughnutChartData;
	stages: WritableSignal<any[]> = signal([]);

	// ==================== Constants ====================
	VarianceStatusDescription = VarianceStatusDescription;

	// ==================== Lifecycle ====================
	constructor(
		private paymentService: PaymentService,
		private errorService: ErrorService,
		private router: Router
	) {}

	ngOnChanges() {
		this.fetchData();
	}

	// ==================== Data Fetching ====================
	fetchData() {
		if (!this.projectId) return;

		this.dataSubscription?.unsubscribe();

		this.dataSubscription = this.paymentService
			.getProjectPaymentDashboard(this.projectId)
			.subscribe({
				next: (response) => {
					this.data.set(response);
					this.preprocessingData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			});
	}

	// ==================== UI Helpers ====================
	preprocessingData() {
		this.stages.set(
			this.data().projectCollection.paymentStages.map((stage) => {
				return {
					percentage: stage.percentage,
					data: {
						totalAmount: stage.invoiceAmount,
						receivedAmount: stage.paymentReceived,
						dueAmount: stage.paymentDue,
						pendingAmount: stage.paymentNotDue,
					},
				};
			})
		);

		this.metaData = [
			{ label: 'Project Title', value: this.data().projectName, type: TableColumnType.default },
			{ label: 'Client', value: this.data().clientName, type: TableColumnType.default },
			{ label: 'Quotation No', value: this.data().quotationNumber, type: TableColumnType.default },
			{
				label: 'Project Sum (MYR)',
				value: this.data().projectValue.signedContractValue,
				type: TableColumnType.currency,
			},
			{
				label: 'Person In Charge',
				value: this.data().personInCharge,
				type: TableColumnType.default,
			},
			{ label: 'Won Deal', value: this.data().wonDealDate, type: TableColumnType.date },
		];

		this.projectMarginChartData = {
			mainValue: this.data().profitMargin.projectProfitMarginPercentage,
			labels: ['Profit Margin', ''],
			datasets: [
				{
					data: [
						this.data().profitMargin.projectProfitMarginPercentage,
						100 - this.data().profitMargin.projectProfitMarginPercentage,
					],
					backgroundColor: ['#FFAF4D', 'transparent'],
				},
			],
		};
	}

	// ==================== Action Handlers ====================
	getVarianceStatusColor(status: VarianceStatus): TagColor {
		return (
			VarianceStatusColorMapping.find((map) => map.label == VarianceStatusDescription[status])
				.color || TagColor.grey
		);
	}

	redirectToProfitMarginSummary() {
		this.router.navigate(['payments', this.projectId, 'profit-margin-summary']);
	}

	redirectToSoa() {
		this.router.navigate(['payments', this.projectId, 'statement-of-accounts']);
	}
}
