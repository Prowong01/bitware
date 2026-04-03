import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Inject,
	Input,
	Output,
	PLATFORM_ID,
	signal,
	WritableSignal,
} from '@angular/core';
import { MenuItemModel } from '../../../../core/models/menu/menu-item';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer } from '@angular/platform-browser';
import { isPlatformBrowser } from '@angular/common';
import { MenuItem } from '../menu-item/menu-item';

@Component({
	selector: 'app-expandable-menu-item',
	imports: [MenuItem],
	templateUrl: './expandable-menu-item.html',
	styleUrl: './expandable-menu-item.scss',
})
export class ExpandableMenuItem {
	@Input() groupName: string = 'Group Name';
	@Input() items: MenuItemModel[] = [];
	@Input() activeMenuItem: string = '';
	@Output() clickEmitter = new EventEmitter<MenuItemModel>();

	caretUpMarkup: WritableSignal<string | null> = signal(null);
	caretDownMarkup: WritableSignal<string | null> = signal(null);
	isExpanded: boolean = true;
	dom: WritableSignal<HTMLDivElement | null> = signal(null);
	maxHeight: string = 'none';

	constructor(
		private http: HttpClient,
		private sanitizer: DomSanitizer,
		@Inject(PLATFORM_ID) private platform: Object
	) {}

	ngOnInit() {
		this.setIconPath();
	}

	ngAfterViewInit() {
		if (isPlatformBrowser(this.platform)) {
			this.dom.set(document.getElementById(`menu-${this.groupName}`) as HTMLDivElement);
			this.maxHeight = this.dom().scrollHeight + 'px';
			this.dom().style.maxHeight = this.maxHeight;
		}
	}

	setIconPath() {
		const caretUpIconPath = 'assets/images/caret-up-full.svg';
		const caretDownIconPath = 'assets/images/caret-down-full.svg';

		this.http.get(caretUpIconPath, { responseType: 'text' }).subscribe((svg) => {
			this.caretUpMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg) as string);
		});

		this.http.get(caretDownIconPath, { responseType: 'text' }).subscribe((svg) => {
			this.caretDownMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg) as string);
		});
	}

	expandCollapse() {
		this.isExpanded = !this.isExpanded;

		if (this.isExpanded) {
			this.dom().style.maxHeight = this.maxHeight;
		} else {
			this.dom().style.maxHeight = '0px';
		}
	}
}
