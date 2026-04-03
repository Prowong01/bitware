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
import { ActivatedRoute } from '@angular/router';
import { BreadcrumbItemModel } from '../../../core/models/ui/breadcrumb';
import { CommunicationService } from '../../../core/services/communication.service';
import { Location } from '@angular/common';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { PopupService } from '../../../shared/services/popup.service';
import { AddTaskBoard } from '../add-task-board/add-task-board';

@Component({
	selector: 'app-project-details',
	imports: [Breadcrumb, Tab, ProjectOverview, Tasks, ClientManagement, AllFiles, Button],
	templateUrl: './project-details.html',
	styleUrl: './project-details.scss',
})
export class ProjectDetails {
	@ViewChild('tasks') tasksComponent: Tasks;

	protected title = 'Projects';
	tabNames: string[] = ['Project Overview', 'Tasks & To-Dos', 'Client Management', 'All Files'];
	selectedTab: WritableSignal<number> = signal(0);
	projectId: WritableSignal<string | null> = signal(null);
	project: WritableSignal<ProjectDetailResponseModel | null> = signal(null);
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
		private popupService: PopupService
	) {}

	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.routeSubscription = this.route.url.subscribe((urlSegments) => {
			const segmentLength = urlSegments.length;

			if (segmentLength === 2) {
				this.selectedTab.set(0);
				return;
			}

			const tabSegment = urlSegments[2].path;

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
			case 'tasks':
				this.selectedTab.set(1);
				break;
			case 'client-management':
				this.selectedTab.set(2);
				break;
			case 'files':
				this.selectedTab.set(3);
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
				this.project.set(response);
				this.setupBreadcrumbs();
				// this.cdr.detectChanges();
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
				label: this.project().projectName || 'Project Details',
				url: `/projects/${this.projectId()}`,
				isActive: true,
			},
		]);
	}

	onTabChange(index: number) {
		this.selectedTab.set(index);

		switch (index) {
			case 0:
				this.location.replaceState(`/projects/${this.projectId()}`);
				this.fetchData();
				break;
			case 1:
				this.location.replaceState(`/projects/${this.projectId()}/tasks`);
				break;
			case 2:
				this.location.replaceState(`/projects/${this.projectId()}/client-management`);
				break;
			case 3:
				this.location.replaceState(`/projects/${this.projectId()}/files`);
				break;
			default:
				this.location.replaceState(`/projects/${this.projectId()}`);
				break;
		}
	}

	onOpenCreateTask() {
		const popup = this.popupService.openCustom(AddTaskBoard);
		popup.componentInstance.projectId = this.projectId();

		popup.result.then((result) => {
			if (result === true) {
				this.tasksComponent.fetchTaskBoards();
			}
		});
	}
}
