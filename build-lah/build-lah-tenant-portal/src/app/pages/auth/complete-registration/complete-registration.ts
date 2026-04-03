import { Component } from '@angular/core';
import { AuthService } from '../../../core/services/api/auth.service';
import { ErrorService } from '../../../core/services/error.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
	selector: 'app-complete-registration',
	imports: [],
	templateUrl: './complete-registration.html',
	styleUrl: './complete-registration.scss',
})
export class CompleteRegistration {
	// ==================== Route & State ====================
	tenantId: string;

	constructor(
		private authService: AuthService,
		private errorService: ErrorService,
		private route: ActivatedRoute,
		private router: Router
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

			this.completeRegistration();
		});
	}

	// ==================== Action Handlers ====================
	completeRegistration() {
		this.authService.completeRegister(this.tenantId).subscribe({
			next: () => {
				this.router.navigate(['/account-setup'], { queryParams: { tenantId: this.tenantId } });
			},
			error: (error) => {
				const errorPopup = this.errorService.showError(error);
				errorPopup.result.then(() => {
					this.router.navigate(['/login']);
				});
			},
		});
	}
}
