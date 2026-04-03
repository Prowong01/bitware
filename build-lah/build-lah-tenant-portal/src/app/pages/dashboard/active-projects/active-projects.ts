import { Component, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';
import { ProgressBar } from '../../../shared/components/charts/progress-bar/progress-bar';
import { DashboardService } from '../../../core/services/api/dashboard.service';
import { ErrorService } from '../../../core/services/error.service';
import { ActiveProjectResponseModel } from '../../../core/models/dashboard/dashboard-model';

@Component({
	selector: 'app-dashboard-active-projects',
	imports: [ProgressBar],
	templateUrl: './active-projects.html',
	styleUrl: './active-projects.scss',
})
export class DashboardActiveProjects {
	projects: WritableSignal<ActiveProjectResponseModel[]> = signal([]);

	constructor(
		private dashboardService: DashboardService,
		private errorService: ErrorService,
		private router: Router
	) {}

	ngOnInit() {
		this.loadProjects();
	}

	loadProjects() {
		this.dashboardService.getActiveProjects().subscribe({
			next: (projects) => {
				this.projects.set(projects);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	navigateToProject(projectId: string) {
		this.router.navigate(['/projects', projectId]);
	}

	navigateToAllProjects() {
		this.router.navigate(['/projects']);
	}
}
