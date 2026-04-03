import { Component, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ErrorService } from '../../../core/services/error.service';
import { SubscriptionService } from '../../../core/services/api/subscription.service';
import { PreSubscriptionStatus } from '../../../core/models/subscription/enum';
import { AuthService } from '../../../core/services/api/auth.service';
import { Loading } from '../../../shared/components/ui-elements/loading/loading';
import { LoginModel, RegisterDeviceModel } from '../../../core/models/auth/auth-model';
import { StorageService } from '../../../core/services/storage.service';
import { DeviceType } from '../../../core/models/auth/enum';

@Component({
	selector: 'app-account-setup',
	imports: [Loading],
	templateUrl: './account-setup.html',
	styleUrl: './account-setup.scss',
})
export class AccountSetup {
	// ==================== Route & State ====================
	tenantId: string;
	status: WritableSignal<PreSubscriptionStatus> = signal(PreSubscriptionStatus.New);
	private _pollingInterval: any;

	// ==================== Reassigned Variables ====================
	PreSubscriptionStatus = PreSubscriptionStatus;

	constructor(
		private authService: AuthService,
		private errorService: ErrorService,
		private route: ActivatedRoute,
		private router: Router,
		private storageService: StorageService
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.route.queryParams.subscribe((params) => {
			this.tenantId = params['tenantId'];
			if (!this.tenantId) {
				const errorPopup = this.errorService.showError('Invalid tenant ID');
				errorPopup.result.then(() => {
					this.router.navigate(['/login']);
				});
				return;
			}
			this.startPollingStatus();
		});
	}

	ngOnDestroy() {
		this.stopPollingStatus();
	}

	// ==================== Data Fetching ====================
	checkAccountSetupStatus() {
		const device: RegisterDeviceModel = {
			deviceNo: this.storageService.deviceId,
			deviceType: DeviceType.Web,
			registrationId: '',
			guiVersion: '1.0.0',
		};

		this.authService.checkRegisterStatus(this.tenantId, device).subscribe({
			next: (response) => {
				this.status.set(response);

				if (this.status() === PreSubscriptionStatus.Completed) {
					this.stopPollingStatus();
					setTimeout(() => {
						this.router.navigate(['/dashboard']);
					}, 2000);
				}
			},
			error: (error) => {
				this.stopPollingStatus();
				const errorPopup = this.errorService.showError(error);
				errorPopup.result.then(() => {
					this.router.navigate(['/dashboard']);
				});
			},
		});
	}

	// ==================== Private Helper Methods ====================
	private startPollingStatus(intervalMs: number = 3000) {
		this.stopPollingStatus(); // Ensure no duplicate polling
		this._pollingInterval = setInterval(() => {
			this.checkAccountSetupStatus();
		}, intervalMs);
	}

	private stopPollingStatus() {
		if (this._pollingInterval) {
			clearInterval(this._pollingInterval);
			this._pollingInterval = undefined;
		}
	}
}
