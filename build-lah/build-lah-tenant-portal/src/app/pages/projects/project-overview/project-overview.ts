import { Component, EventEmitter, Input, Output, signal, WritableSignal } from '@angular/core';
import { ProjectDetailResponseModel } from '../../../core/models/project/project-model';
import { ProjectFormTypeDescription } from '../../../core/models/project/enum';
import { CustomDatePipe } from '../../../core/pipes/custom-date-pipe';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { Router } from '@angular/router';
import { PaymentService } from '../../../core/services/api/payment.service';
import { forkJoin, Subscription } from 'rxjs';
import { ProjectPaymentDashboardResponseModel } from '../../../core/models/payment/payment-model';
import { ErrorService } from '../../../core/services/error.service';
import { DoughnutChartData } from '../../../core/models/ui/doughnut-chart-data';
import { DoughnutChart } from '../../../shared/components/charts/doughnut-chart/doughnut-chart';
import { AvatarGroup } from '../../../shared/components/data-display/avatar-group/avatar-group';
import { AvatarModel } from '../../../core/models/ui/avatar';
import { ProjectAttachmentDetails } from '../project-attachment-details/project-attachment-details';
import { OffcanvasService } from '../../../shared/services/offcanvas.service';
import { HalfDoughnutChart } from '../../../shared/components/charts/half-doughnut-chart/half-doughnut-chart';
import { ProgressBar } from '../../../shared/components/charts/progress-bar/progress-bar';
import { PopupService } from '../../../shared/services/popup.service';
import { ManageProjectHandler } from '../manage-project-handler/manage-project-handler';
import { VerticalTimeline } from '../../../shared/components/data-display/vertical-timeline/vertical-timeline';

@Component({
	selector: 'app-project-overview',
	imports: [
		CustomDatePipe,
		Button,
		DoughnutChart,
		AvatarGroup,
		HalfDoughnutChart,
		ProgressBar,
		VerticalTimeline,
	],
	templateUrl: './project-overview.html',
	styleUrl: './project-overview.scss',
})
export class ProjectOverview {
	@Input() projectId: string | null = null;
	@Input() project: ProjectDetailResponseModel | null = null;

	@Output() onUpdate = new EventEmitter<void>();

	projectPayment: ProjectPaymentDashboardResponseModel | null = null;
	chartData: WritableSignal<DoughnutChartData | null> = signal(null);
	projectMarginChartData: WritableSignal<DoughnutChartData | null> = signal(null);
	dataSubscription: Subscription;
	avatarGroup: AvatarModel[] = [];
	readonly projectFormTypeDescription = ProjectFormTypeDescription;

	constructor(
		private router: Router,
		private paymentService: PaymentService,
		private errorService: ErrorService,
		private offcanvasService: OffcanvasService,
		private popupService: PopupService
	) {}

	ngOnInit() {
		this.fetchData();
		this.preprocessingInput();
	}

	ngOnChanges() {
		if (this.projectId && this.project) {
			this.fetchData();
		}

		this.preprocessingInput();
	}

	ngOnDestroy() {
		this.dataSubscription?.unsubscribe();
	}

	fetchData() {
		if (!this.projectId || !this.project) return;

		this.dataSubscription?.unsubscribe();

		const apiCalls = [];

		if (this.project?.isHandler) {
			apiCalls.push(this.paymentService.getProjectPaymentDashboard(this.projectId));
		}

		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: (response) => {
				let paymentResponse;

				if (this.project?.isHandler) {
					[paymentResponse] = response;
					this.projectPayment = paymentResponse;
				}

				this.preprocessingData();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	preprocessingData() {
		if (!this.projectPayment || !this.project) return;

		if (this.project?.isHandler && this.projectPayment) {
			const paymentReceived = this.projectPayment.projectCollection.paymentStages.reduce(
				(sum, stage) => sum + stage.paymentReceived,
				0
			);
			const nextPayment = this.projectPayment.projectCollection.paymentStages.reduce(
				(sum, stage) => sum + stage.paymentDue,
				0
			);
			const paymentNotDue = this.projectPayment.projectCollection.paymentStages.reduce(
				(sum, stage) => sum + stage.paymentNotDue,
				0
			);

			this.chartData.set({
				mainLabel: 'Project Value (MYR)',
				mainValue: this.projectPayment.projectCollection.totalContractValue,
				labels: ['Payment Received', 'Next Payment', 'Payment Not Due'],
				datasets: [
					{
						data: [paymentReceived, nextPayment, paymentNotDue],
						backgroundColor: ['#6ED388', '#CF1322', '#FFAF4D'],
					},
				],
			});

			this.projectMarginChartData.set({
				mainLabel: 'Profit Margins',
				mainValue: this.projectPayment.profitMargin.projectProfitMarginPercentage,
				labels: ['Profit Margin', ''],
				datasets: [
					{
						data: [
							this.projectPayment.profitMargin.projectProfitMarginPercentage,
							100 - this.projectPayment.profitMargin.projectProfitMarginPercentage,
						],
						backgroundColor: ['#FFAF4D', 'transparent'],
					},
				],
			});
		}
	}

	preprocessingInput() {
		if (!this.project) return;

		this.avatarGroup = this.project?.handlers.map((handler) => ({
			userName: handler.userName,
			imageUrl: handler.userProfilePictureUrl,
		}));
	}

	redirectToEditProject() {
		this.router.navigate([`/projects/${this.projectId}/edit-project`]);
	}

	openProjectAttachment(attachmentId: string) {
		const offcanvas = this.offcanvasService.open(ProjectAttachmentDetails);
		offcanvas.componentInstance.attachmentId = attachmentId;
		offcanvas.componentInstance.project = this.project;

		offcanvas.result.then((result: any) => {
			this.fetchData();
		});
	}

	redirectToPayment() {
		this.router.navigate([`/payments/${this.projectId}`]);
	}

	redirectToConstructionProgress() {
		if (!this.projectId) return;
		this.router.navigate([`/projects/${this.projectId}/construction-progress`]);
	}

	openManageHandlerModal() {
		const modal = this.popupService.openCustom(ManageProjectHandler);
		modal.componentInstance.projectId = this.projectId || '';

		modal.result.then((result: any) => {
			if (result) {
				this.fetchData();
				this.onUpdate.emit();
			}
		});
	}

	openConstructionProgressDocument(documentUrl?: string) {
		if (!documentUrl) return;
		window.open(documentUrl, '_blank', 'noopener');
	}
}
