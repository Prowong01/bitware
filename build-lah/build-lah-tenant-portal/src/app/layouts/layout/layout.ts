import {
	ChangeDetectorRef,
	Component,
	Inject,
	PLATFORM_ID,
	signal,
	WritableSignal,
} from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { BreakpointService } from '../../shared/services/breakpoint.service';
import { AccountService } from '../../core/services/api/account.service';
import { isPlatformBrowser } from '@angular/common';
import { UserProfile } from '../../core/models/user/user-profile';
import { Subscription } from 'rxjs';
import { CommunicationService } from '../../core/services/communication.service';
import { MenuItemModel } from '../../core/models/menu/menu-item';
import { MenuService } from '../../core/services/menu.service';
import { MenuItem } from '../../shared/components/layout/menu-item/menu-item';
import { ExpandableMenuItem } from '../../shared/components/layout/expandable-menu-item/expandable-menu-item';
import { AuthService } from '../../core/services/api/auth.service';
import { FullScreenLoading } from '../../shared/components/ui-elements/full-screen-loading/full-screen-loading';
import { UpgradeNowBox } from '../../shared/components/ui-elements/upgrade-now-box/upgrade-now-box';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer } from '@angular/platform-browser';
import { DropdownMenu } from '../../shared/components/forms/dropdown-menu/dropdown-menu';
import { DropdownMenuOption } from '../../core/models/ui/dropdown-menu';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { ErrorService } from '../../core/services/error.service';
import { ProjectService } from '../../core/services/api/project.service';

@Component({
	selector: 'app-layout',
	imports: [
		RouterOutlet,
		MatSidenavModule,
		MenuItem,
		ExpandableMenuItem,
		FullScreenLoading,
		NgbDropdownModule,
	],
	templateUrl: './layout.html',
	styleUrl: './layout.scss',
})
export class Layout {
	isAdmin: WritableSignal<boolean> = signal(false);
	isMd: boolean = false;
	sidenavMode: WritableSignal<any> = signal('side');
	isSidenavOpen: boolean = true;
	profile: WritableSignal<UserProfile | null> = signal(null);
	profileSubscription: Subscription;
	menu: WritableSignal<MenuItemModel[]> = signal([]);
	adminMenu: WritableSignal<MenuItemModel[]> = signal([]);
	adminSubscription: Subscription;
	activeProjects: WritableSignal<MenuItemModel[]> = signal([]);
	activeProjectsSubscription: Subscription;
	activeMenuItem: WritableSignal<string> = signal('');
	activeMenuItemSubscription: Subscription;
	caretDownMarkup: WritableSignal<string | null> = signal(null);
	profileMenuOptions: WritableSignal<DropdownMenuOption[]> = signal([
		{ label: 'Settings', value: 'settings' },
		{ label: 'Logout', value: 'logout' },
	]);

	constructor(
		private breakpointService: BreakpointService,
		private accountService: AccountService,
		private router: Router,
		@Inject(PLATFORM_ID) private platform: Object,
		private authService: AuthService,
		private communicationService: CommunicationService,
		private menuService: MenuService,
		private cdr: ChangeDetectorRef,
		private http: HttpClient,
		private sanitizer: DomSanitizer,
		private errorService: ErrorService,
		private projectService: ProjectService
	) {}

	ngOnInit() {
		if (isPlatformBrowser(this.platform)) {
			this.setupDynamicSidenav();
			this.setupProfile();
			this.setupMenu();
			this.setIconPath();

			this.activeMenuItemSubscription = this.communicationService.currentMenuItem$.subscribe(
				(item: string) => {
					this.activeMenuItem.set(item);
					this.cdr.detectChanges(); // Ensure the view is updated with the new active menu item
				}
			);

			this.fetchActiveProjects();
			this.activeProjectsSubscription = this.communicationService.activeProjectsChanged$.subscribe(() => {
				this.fetchActiveProjects();
			});
		}
	}

	ngOnDestroy() {
		this.adminSubscription?.unsubscribe();
		this.profileSubscription?.unsubscribe();
		this.activeProjectsSubscription?.unsubscribe();
	}

	setupProfile() {
		this.profileSubscription = this.communicationService.currentUserProfile$.subscribe(
			(profile: UserProfile | null) => {
				if (profile) {
					this.profile.set(profile);
					this.cdr.markForCheck(); // Ensure the view is updated with the new profile data
				}

				if (this.authService.isAuthenticated() && !profile) {
					this.accountService.getUserprofile().subscribe({
						error: (error) => {
							this.errorService.showError(error);
						},
					});
				}
			}
		);
	}

	setupMenu() {
		this.adminSubscription = this.authService.isAdmin().subscribe((isAdmin) => {
			if (isAdmin) {
				this.isAdmin.set(true);
				this.adminMenu.set(this.menuService.AdminMenu);
				this.menu.set(this.menuService.AdminMainMenu);
			} else {
				this.menu.set(this.menuService.MainMenu);
			}

			this.cdr.markForCheck(); // Ensure the view is updated with the new profile data
		});
	}

	setupDynamicSidenav() {
		this.breakpointService.isMd$.subscribe((isMd) => {
			if (isMd) {
				this.isSidenavOpen = false;
				this.sidenavMode.set('over');
			} else {
				this.isSidenavOpen = true;
				this.sidenavMode.set('side');
			}

			this.isMd = isMd;

			this.cdr.markForCheck();
		});
	}

	logout() {
		this.authService.logout().subscribe({
			next: (response) => {
				this.router.navigate(['/login']);
			},
		});
	}

	selectMenuItem(item: MenuItemModel) {
		this.communicationService.passCurrentMenuItem(item.name);
		this.router.navigate([item.url]);
	}

	setIconPath() {
		const caretDownIconPath = 'assets/images/caret-down-full.svg';

		this.http.get(caretDownIconPath, { responseType: 'text' }).subscribe((svg) => {
			this.caretDownMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg) as string);
		});
	}

	fetchActiveProjects() {
		this.projectService.getProjectListing({
			skip: 0,
			take: 100,
			currentPage: 1,
			orderBy: 'CreatedAt',
			isOrderByDesc: true,
		}).subscribe({
			next: (result) => {
				const activeItems = result.data
					.filter((p) => p.isFavourite)
					.map((p) => ({
						name: p.projectName,
						url: '/projects/' + p.id,
					}));
				this.activeProjects.set(activeItems);
				this.cdr.markForCheck();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	onProfileMenuSelect(option: string) {
		if (option === 'logout') {
			this.logout();
		} else if (option === 'settings') {
			this.router.navigate(['/user-settings']);
		}
	}
}
