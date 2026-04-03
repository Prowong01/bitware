import { ChangeDetectorRef, Component, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { ProjectService } from '../../../core/services/api/project.service';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ProjectDetailResponseModel } from '../../../core/models/project/project-model';
import { StatementOfAccountResponseModel } from '../../../core/models/payment/payment-model';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { CommunicationService } from '../../../core/services/communication.service';
import { ErrorService } from '../../../core/services/error.service';
import { PercentagePipe } from '../../../core/pipes/percentage-pipe';
import {
	PaymentStageStatus,
	PaymentStageStatusDescription,
} from '../../../core/models/payment/enum';

@Component({
	selector: 'app-statement-of-accounts',
	imports: [Breadcrumb, PercentagePipe],
	templateUrl: './statement-of-accounts.html',
	styleUrl: './statement-of-accounts.scss',
})
export class StatementOfAccounts {
	projectId: string | null = null;
	routeSubscription: Subscription;
	dataSubscription: Subscription;
	breadcrumbItems: BreadcrumbItemModel[] = [];
	project: WritableSignal<ProjectDetailResponseModel> | null = signal(null);
	soa: WritableSignal<StatementOfAccountResponseModel | null> = signal(null);

	protected activeMenuItem = 'Payment';

	PaymentStageStatus = PaymentStageStatus;
	PaymentStageStatusDescription = PaymentStageStatusDescription;

	constructor(
		private route: ActivatedRoute,
		private projectService: ProjectService,
		private paymentService: PaymentService,
		private communicationService: CommunicationService,
		private errorService: ErrorService,
		private cdr: ChangeDetectorRef
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.activeMenuItem);
		this.routeSubscription = this.route.paramMap.subscribe((params) => {
			this.projectId = params.get('projectId');
			this.fetchData();
		});
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	fetchData() {
		this.dataSubscription?.unsubscribe();

		const apiCalls: any = [
			this.projectService.getProjectById(this.projectId!),
			this.paymentService.getStatementOfAccount(this.projectId!),
		];
		this.dataSubscription = forkJoin(apiCalls).subscribe({
			next: (result) => {
				const [projectData, statementOfAccountData] = result as [
					ProjectDetailResponseModel,
					StatementOfAccountResponseModel
				];

				this.project.set(projectData);
				this.soa.set(statementOfAccountData);

				this.setupBreadcrumbs();
				this.cdr.detectChanges();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	private setupBreadcrumbs() {
		this.breadcrumbItems = [
			{ label: 'Payments', url: '/payments' },
			{ label: this.project().projectCode, url: `/payments/${this.projectId}` },
			{ label: 'Statement of Accounts', url: '', isActive: true },
		];
	}
}
