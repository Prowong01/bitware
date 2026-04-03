import { ChangeDetectorRef, Component, signal, WritableSignal } from '@angular/core';
import { CommunicationService } from '../../core/services/communication.service';
import { Tab } from '../../shared/components/layout/tab/tab';
import { PaymentDashboard } from './payment-dashboard/payment-dashboard';
import { PaymentClientCollection } from './payment-client-collection/payment-client-collection';
import { PaymentVendorPayment } from './payment-vendor-payment/payment-vendor-payment';
import { Button } from '../../shared/components/ui-elements/button/button';
import { DropdownMenu } from '../../shared/components/forms/dropdown-menu/dropdown-menu';
import { TenantService } from '../../core/services/api/tenant.service';
import { DropdownMenuOption } from '../../core/models/ui/dropdown-menu';
import { Subscription } from 'rxjs';
import { ErrorService } from '../../core/services/error.service';
import { StorageService } from '../../core/services/storage.service';
import { AuthService } from '../../core/services/api/auth.service';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer } from '@angular/platform-browser';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Location } from '@angular/common';
import { PaymentService } from '../../core/services/api/payment.service';
import {
	GetClientCollectionsRequestModel,
	GetVendorPaymentsListingRequestModel,
} from '../../core/models/payment/payment-model';

@Component({
	selector: 'app-payment',
	imports: [
		Tab,
		PaymentDashboard,
		PaymentClientCollection,
		PaymentVendorPayment,
		Button,
		DropdownMenu,
		NgbDropdownModule,
		RouterLink,
	],
	templateUrl: './payment.html',
	styleUrl: './payment.scss',
})
export class Payment {
	// ==================== UI State ====================
	protected title = 'Payment';
	tabNames = ['Dashboard', 'Client Collection', 'Vendor Payment'];
	selectedTab: WritableSignal<number> = signal(0);
	showClientFilter: WritableSignal<boolean> = signal(false);
	showVendorFilter: WritableSignal<boolean> = signal(false);
	isAdmin: boolean = false;
	caretDownMarkup: WritableSignal<string | null> = signal(null);

	// ==================== Subscriptions ====================
	adminSubscription: Subscription;
	routeSubscription: Subscription;

	// ==================== Data & State ====================
	tenantDropdownOptions: DropdownMenuOption[] = [];
	selectedUserId: string | null = null;
	tenantPatchIndex: number | null = null;

	// ==================== Lifecycle ====================
	constructor(
		private communicationService: CommunicationService,
		private tenantService: TenantService,
		private errorService: ErrorService,
		private storageService: StorageService,
		private authService: AuthService,
		private http: HttpClient,
		private sanitizer: DomSanitizer,
		private cdr: ChangeDetectorRef,
		private location: Location,
		private route: ActivatedRoute,
		private paymentService: PaymentService
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.fetchTenants();
		this.checkAdmin();
		this.setIconPath();

		this.routeSubscription = this.route.url.subscribe((urlSegments) => {
			const segmentLength = urlSegments.length;

			if (segmentLength === 1) {
				this.selectedTab.set(0);
				return;
			}

			const tabSegment = urlSegments[1].path;
			switch (tabSegment) {
				case 'client-collections':
					this.selectedTab.set(1);
					break;
				case 'vendor-payments':
					this.selectedTab.set(2);
					break;
				default:
					this.selectedTab.set(0);
					break;
			}
		});
	}

	ngOnDestroy() {
		this.adminSubscription?.unsubscribe();
		this.routeSubscription?.unsubscribe();
	}

	// ==================== Data Fetching ====================
	fetchTenants() {
		this.tenantService.getTenantDropdown().subscribe({
			next: (response) => {
				this.tenantDropdownOptions = response.map((tenant) => {
					return { label: tenant.fullName, value: tenant.id };
				});

				this.tenantPatchIndex = this.tenantDropdownOptions.findIndex(
					(tenant) => tenant.value === this.storageService.userId
				);
				this.selectedUserId = this.storageService.userId;
				this.cdr.detectChanges();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Action Handlers ====================
	export() {
		if (this.selectedTab() === 0) {
			this.paymentService.exportPortfolioDashboard().subscribe({
				next: (response) => {
					const blob = new Blob([response], {
						type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					});
					const url = window.URL.createObjectURL(blob);
					const a = document.createElement('a');
					a.href = url;
					a.download = `Payment_Dashboard_${new Date().toISOString()}.xlsx`;
					a.click();
					window.URL.revokeObjectURL(url);
				},
			});
		} else if (this.selectedTab() === 1) {
			const model: GetClientCollectionsRequestModel = {
				orderBy: null,
				isOrderByDesc: null,
				skip: null,
				take: null,
				currentPage: null,
			};

			this.paymentService.exportClientCollectionListing(model).subscribe({
				next: (response) => {
					const blob = new Blob([response], {
						type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					});
					const url = window.URL.createObjectURL(blob);
					const a = document.createElement('a');
					a.href = url;
					a.download = `Client_Collection_${new Date().toISOString()}.xlsx`;
					a.click();
					window.URL.revokeObjectURL(url);
				},
			});
		} else if (this.selectedTab() === 2) {
			const model: GetVendorPaymentsListingRequestModel = {
				orderBy: null,
				isOrderByDesc: null,
				skip: null,
				take: null,
				currentPage: null,
			};

			this.paymentService.exportVendorPaymentListing(model).subscribe({
				next: (response) => {
					const blob = new Blob([response], {
						type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					});
					const url = window.URL.createObjectURL(blob);
					const a = document.createElement('a');
					a.href = url;
					a.download = `Vendor_Payment_${new Date().toISOString()}.xlsx`;
					a.click();
					window.URL.revokeObjectURL(url);
				},
			});
		}
	}

	toggleFilter() {
		if (this.selectedTab() === 1) {
			this.showClientFilter.set(!this.showClientFilter());
		} else if (this.selectedTab() === 2) {
			this.showVendorFilter.set(!this.showVendorFilter());
		}
	}

	selectUserId(id: string) {
		this.selectedUserId = id;
		this.tenantPatchIndex = this.tenantDropdownOptions.findIndex((tenant) => tenant.value === id);
	}

	checkAdmin() {
		this.adminSubscription = this.authService.isAdmin().subscribe({
			next: (isAdmin) => {
				this.isAdmin = isAdmin;
			},
		});
	}

	setIconPath() {
		const caretDownIconPath = 'assets/images/caret-down-full.svg';

		this.http.get(caretDownIconPath, { responseType: 'text' }).subscribe((svg) => {
			this.caretDownMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg) as string);
		});
	}

	onTabSelected(index: number) {
		this.selectedTab.set(index);

		switch (index) {
			case 0:
				this.location.replaceState(`/payments`);
				break;
			case 1:
				this.location.replaceState(`/payments/client-collections`);
				break;
			case 2:
				this.location.replaceState(`/payments/vendor-payments`);
				break;
			default:
				this.location.replaceState(`/payments`);
				break;
		}
	}
}
