import { Component, signal, WritableSignal } from '@angular/core';
import { CommunicationService } from '../../../core/services/communication.service';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { ErrorService } from '../../../core/services/error.service';
import { PaymentService } from '../../../core/services/api/payment.service';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import {
	CategoryProfitMarginModel,
	ProfitMarginDetailResponseModel,
	UpdateCostEstimateRequestModel,
} from '../../../core/models/payment/payment-model';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { EditableTableHeader } from '../../../core/models/ui/table';
import { EditableTableInputType } from '../../../core/models/ui/enum';
import { EditableTable } from '../../../shared/components/data-display/editable-table/editable-table';
import {
	BudgetStatusColorMapping,
	BudgetStatusDescription,
} from '../../../core/models/payment/enum';

@Component({
	selector: 'app-profit-margin-summary',
	imports: [Breadcrumb, EditableTable],
	templateUrl: './profit-margin-summary.html',
	styleUrl: './profit-margin-summary.scss',
})
export class ProfitMarginSummary {
	// ==================== Route & State ====================
	selectedMenuItem: string = 'Payment';
	projectId: string | null = null;
	data: WritableSignal<ProfitMarginDetailResponseModel> | null = signal(null);

	// ==================== Breadcrumbs ====================
	breadcrumbItems: BreadcrumbItemModel[] = [];

	// ==================== Subscriptions ====================
	routeSubscription: Subscription;

	// ==================== Table State ====================
	currentPage: WritableSignal<number> = signal(1);
	totalItems: WritableSignal<number> = signal(0);
	itemsPerPage: WritableSignal<number> = signal(15);
	sortBy: WritableSignal<string> = signal('createdAt');
	isOrderDesc: WritableSignal<boolean> = signal(true);
	headers: EditableTableHeader[] = [
		{
			label: 'Scope of Work',
			key: 'scopeOfWork',
			type: EditableTableInputType.default,
			isEditable: false,
		},
		{
			label: 'Quotation Value',
			key: 'quotationValue',
			type: EditableTableInputType.currency,
			isEditable: false,
		},
		{
			label: 'Budgeted Cost',
			key: 'budgetedCost',
			type: EditableTableInputType.currency,
			isEditable: false,
		},
		{
			label: 'Vendor Quote Received',
			key: 'vendorQuoteReceived',
			type: EditableTableInputType.currency,
			isEditable: true,
			editFunction: this.onVendorQuoteEdit.bind(this),
		},
		{
			label: 'Within / Over Budget',
			key: 'budgetStatus',
			type: EditableTableInputType.enumTag,
			enumDescription: BudgetStatusDescription,
			tags: BudgetStatusColorMapping,
			isEditable: false,
		},
		{
			label: 'Total Incurred Cost',
			key: 'totalIncurredCost',
			type: EditableTableInputType.currency,
			isEditable: false,
		},
		{
			label: 'Profit',
			key: 'profit',
			type: EditableTableInputType.currency,
			isEditable: false,
		},
		{
			label: 'Profit Margin (%)',
			key: 'profitMarginPercentage',
			type: EditableTableInputType.default,
			isEditable: false,
		},
	];

	constructor(
		private communicationService: CommunicationService,
		private paymentService: PaymentService,
		private errorService: ErrorService,
		private route: ActivatedRoute
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.selectedMenuItem);

		this.route.paramMap.subscribe((params) => {
			this.projectId = params.get('projectId');
			this.fetchData();
		});
	}

	// ==================== Data Fetching ====================
	fetchData() {
		this.paymentService.getProfitMarginDetails(this.projectId).subscribe({
			next: (response) => {
				this.data.set(response);
				this.setupBreadcrumbs();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Action Handlers ====================
	onPageSizeChange(newPageSize: number) {
		this.itemsPerPage.set(newPageSize);
		this.currentPage.set(1);
		this.fetchData();
	}

	onPageChange(newPage: number) {
		this.currentPage.set(newPage);
		this.fetchData();
	}

	// onSortChange(header: TableHeader) {
	// 	if (header.sortProperty === this.sortBy()) {
	// 		this.isOrderDesc.set(header.sortOrder === SortOrder.asc ? false : true);
	// 	} else {
	// 		this.sortBy.set(header.sortProperty || header.key);
	// 		this.isOrderDesc.set(false);
	// 	}

	// 	this.fetchData();
	// }

	// ==================== Private Helper Methods ====================
	private setupBreadcrumbs() {
		this.breadcrumbItems = [
			{ label: 'Payment', url: '/payments' },
			{ label: this.data().projectCode, url: `/payments/${this.projectId}` },
			{ label: 'Profit Margin Summary', url: '', isActive: true },
		];
	}

	private onVendorQuoteEdit(item: any) {
		const model: UpdateCostEstimateRequestModel = {
			vendorQuoteReceived: item.vendorQuoteReceived.value,
		};

		this.paymentService
			.updateCategoryCostEstimate(this.projectId, item.categoryId, model)
			.subscribe({
				next: () => {
					this.fetchData();
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			});
	}
}
