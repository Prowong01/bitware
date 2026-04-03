import { ChangeDetectorRef, Component, signal, ViewChild, WritableSignal } from '@angular/core';
import { Breadcrumb } from '../../../shared/components/layout/breadcrumb/breadcrumb';
import { Tab } from '../../../shared/components/layout/tab/tab';
import { ProjectOverview } from '../project-overview/project-overview';
import { Tasks } from '../tasks/tasks';
import { ClientManagement } from '../client-management/client-management';
import { AllFiles } from '../all-files/all-files';
import { ProjectService } from '../../../core/services/api/project.service';
import { ErrorService } from '../../../core/services/error.service';
import { ProjectDetailResponseModel } from '../../../core/models/project/project-model';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { CommunicationService } from '../../../core/services/communication.service';
import { Location } from '@angular/common';
import { EditProjectTimeline } from '../edit-project-timeline/edit-project-timeline';
import { EditPaymentTimeline } from '../edit-payment-timeline/edit-payment-timeline';
import { PopupService } from '../../../shared/services/popup.service';
import { Button } from '../../../shared/components/ui-elements/button/button';

@Component({
	selector: 'app-edit-project',
	imports: [Breadcrumb, Tab, EditProjectTimeline, EditPaymentTimeline, Button],
	templateUrl: './edit-project.html',
	styleUrl: './edit-project.scss',
})
export class EditProject {
	@ViewChild('projectTimeline') projectTimeline: EditProjectTimeline;

	protected title = 'Projects';
	tabNames: string[] = ['Project Timeline', 'Payment Timeline'];
	selectedTab: WritableSignal<number> = signal(0);
	projectId: WritableSignal<string | null> = signal(null);
	project: ProjectDetailResponseModel | null = null;
	paramSubscription: Subscription;
	routeSubscription: Subscription;
	dataSubscription: Subscription;
	breadcrumbItems: WritableSignal<BreadcrumbItemModel[]> = signal([]);

	constructor(
		private projectService: ProjectService,
		private errorService: ErrorService,
		private route: ActivatedRoute,
		private communicationService: CommunicationService,
		private cdr: ChangeDetectorRef,
		private location: Location,
		private router: Router
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.routeSubscription = this.route.url.subscribe((urlSegments) => {
			const segmentLength = urlSegments.length;

			if (segmentLength === 3) {
				this.selectedTab.set(0);
				return;
			}

			const tabSegment = urlSegments[3].path;

			this.setSelectedTab(tabSegment);
		});

		this.paramSubscription = this.route.paramMap.subscribe((params) => {
			this.projectId.set(params.get('id'));
			this.fetchData();
		});
	}

	ngOnDestroy() {
		this.paramSubscription?.unsubscribe();
		this.routeSubscription?.unsubscribe();
		this.dataSubscription?.unsubscribe();
	}

	setSelectedTab(path: string) {
		switch (path) {
			case 'payment-timeline':
				this.selectedTab.set(1);
				break;
			default:
				this.selectedTab.set(0);
				break;
		}
	}

	fetchData() {
		this.dataSubscription?.unsubscribe();

		if (!this.projectId()) return;

		this.dataSubscription = this.projectService.getProjectById(this.projectId()).subscribe({
			next: (response) => {
				if (!response.isHandler) {
					const popup = this.errorService.showError({
						message: 'You do not have permission to edit this project.',
					});
					popup.result.then(() => {
						this.router.navigate(['/projects']);
					});
				}
				this.project = response;
				this.setupBreadcrumbs();
				this.cdr.detectChanges();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	setupBreadcrumbs() {
		this.breadcrumbItems.set([
			{ label: 'Projects', url: '/projects' },
			{
				label: this.project?.projectName || 'Project Details',
				url: `/projects/${this.projectId()}`,
			},
			{
				label: 'Edit Project',
				url: `/projects/${this.projectId()}/edit-project`,
				isActive: true,
			},
		]);
	}

	onTabChange(index: number) {
		this.selectedTab.set(index);

		switch (index) {
			case 0:
				this.location.replaceState(`/projects/${this.projectId()}/edit-project`);
				break;
			case 1:
				this.location.replaceState(`/projects/${this.projectId()}/edit-project/payment-timeline`);
				break;
			default:
				this.location.replaceState(`/projects/${this.projectId()}/edit-project`);
				break;
		}
	}

	addProjectTimeline() {
		this.projectTimeline.onProjectTimelineAdd();
	}
}
