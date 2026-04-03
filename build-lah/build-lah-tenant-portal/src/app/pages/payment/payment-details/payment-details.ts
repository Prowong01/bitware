import { Component, Input, signal, WritableSignal } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { Tab } from '../../../shared/components/layout/tab/tab';
import { PaymentDetailsDashboard } from '../payment-details-dashboard/payment-details-dashboard';
import { PaymentDetailsQuotation } from '../payment-details-quotation/payment-details-quotation';
import { PaymentDetailsVarianceOrders } from '../payment-details-variance-orders/payment-details-variance-orders';
import { PaymentDetailsProjectInvoices } from '../payment-details-project-invoices/payment-details-project-invoices';
import { PaymentDetailsVendorInvoices } from '../payment-details-vendor-invoices/payment-details-vendor-invoices';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { CommunicationService } from '../../../core/services/communication.service';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { ProjectDetailResponseModel } from '../../../core/models/project/project-model';
import { Location } from '@angular/common';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { PaymentService } from '../../../core/services/api/payment.service';

@Component({
	selector: 'app-payment-details',
	imports: [
		Breadcrumb,
		Tab,
		PaymentDetailsDashboard,
		PaymentDetailsQuotation,
		PaymentDetailsVarianceOrders,
		PaymentDetailsProjectInvoices,
		PaymentDetailsVendorInvoices,
		Button,
	],
	templateUrl: './payment-details.html',
	styleUrl: './payment-details.scss',
})
export class PaymentDetails {
	// ==================== Route & State ====================
	projectId: WritableSignal<string | null> = signal(null);
	project: WritableSignal<ProjectDetailResponseModel | null> = signal(null);
	selectedMenuItem: string = 'Payment';

	// ==================== Subscriptions ====================
	paramSubscription: Subscription;
	routeSubscription: Subscription;

	// ==================== UI State ====================
	tabNames: string[] = [
		'Dashboard',
		'Quotation',
		'Variance Orders',
		'Project Invoices',
		'Vendor Invoices',
	];
	selectedTab: WritableSignal<number> = signal(0);
	showQuotationFilter: WritableSignal<boolean> = signal(false);
	showVarianceFilter: WritableSignal<boolean> = signal(false);
	showProjectInvoiceFilter: WritableSignal<boolean> = signal(false);
	showVendorInvoiceFilter: WritableSignal<boolean> = signal(false);

	// ==================== Breadcrumbs ====================
	breadcrumbs: WritableSignal<BreadcrumbItemModel[]> = signal([]);

	// ==================== Lifecycle ====================
	constructor(
		private route: ActivatedRoute,
		private communicationService: CommunicationService,
		private projectService: ProjectService,
		private errorService: ErrorService,
		private router: Router,
		private location: Location,
		private paymentService: PaymentService
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.selectedMenuItem);

		this.paramSubscription = this.route.paramMap.subscribe((params) => {
			this.projectId.set(params.get('projectId'));
			this.checkData();
		});

		this.routeSubscription = this.route.url.subscribe((urlSegments) => {
			const segmentLength = urlSegments.length;

			if (segmentLength === 2) {
				this.selectedTab.set(0);
				return;
			}

			const tabSegment = urlSegments[2].path;

			this.setSelectedTab(tabSegment);
		});
	}

	// ==================== Private Helper Methods ====================
	setSelectedTab(path: string) {
		switch (path) {
			case 'quotation':
				this.selectedTab.set(1);
				break;
			case 'variance-orders':
				this.selectedTab.set(2);
				break;
			case 'client-invoices':
				this.selectedTab.set(3);
				break;
			case 'vendor-invoices':
				this.selectedTab.set(4);
				break;
			default:
				this.selectedTab.set(0);
				break;
		}
	}

	checkData() {
		this.projectService.getProjectById(this.projectId()).subscribe({
			next: (result) => {
				this.project.set(result);
				this.setupBreadcrumbs();
			},
			error: (error) => {
				const popup = this.errorService.showError(error);
				popup.result.then(() => {
					this.router.navigate(['/payments']);
				});
			},
		});
	}

	ngOnDestroy() {
		this.routeSubscription?.unsubscribe();
		this.paramSubscription?.unsubscribe();
	}

	// ==================== Action Handlers ====================
	onTabChange(index: number) {
		this.selectedTab.set(index);

		switch (index) {
			case 0:
				this.location.replaceState(`/payments/${this.projectId()}`);
				break;
			case 1:
				this.location.replaceState(`/payments/${this.projectId()}/quotation`);
				break;
			case 2:
				this.location.replaceState(`/payments/${this.projectId()}/variance-orders`);
				break;
			case 3:
				this.location.replaceState(`/payments/${this.projectId()}/client-invoices`);
				break;
			case 4:
				this.location.replaceState(`/payments/${this.projectId()}/vendor-invoices`);
				break;
			default:
				this.location.replaceState(`/payments/${this.projectId()}`);
				break;
		}
	}

	setupBreadcrumbs() {
		this.breadcrumbs.set([
			{ label: 'Payment', url: '/payments' },
			{ label: this.project().projectCode, url: `/payments/${this.projectId()}`, isActive: true },
		]);
	}

	export() {
		this.paymentService.exportProjectPaymentDashboard(this.projectId()).subscribe({
			next: (response) => {
				const blob = new Blob([response], {
					type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				});
				const url = window.URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = `Project_Payment_Dashboard_${this.project().projectCode}.xlsx`;
				a.click();
				window.URL.revokeObjectURL(url);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	toggleFilter() {
		if (this.selectedTab() === 1) {
			this.showQuotationFilter.set(!this.showQuotationFilter());
		} else if (this.selectedTab() === 2) {
			this.showVarianceFilter.set(!this.showVarianceFilter());
		} else if (this.selectedTab() === 3) {
			this.showProjectInvoiceFilter.set(!this.showProjectInvoiceFilter());
		} else if (this.selectedTab() === 4) {
			this.showVendorInvoiceFilter.set(!this.showVendorInvoiceFilter());
		}
	}

	onCreate() {
		if (this.selectedTab() === 1) {
			this.router.navigate([`/leads-quotations/${this.project().leadId}/add-quotation`]);
		} else if (this.selectedTab() === 2) {
			this.router.navigate([`/payments/${this.projectId()}/add-variance-order`]);
		} else if (this.selectedTab() === 3) {
			this.router.navigate([`/payments/${this.projectId()}/create-client-invoice`]);
		} else if (this.selectedTab() === 4) {
			this.router.navigate([`/payments/${this.projectId()}/create-vendor-invoice`]);
		}
	}
}
