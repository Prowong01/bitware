import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Host,
	HostListener,
	Inject,
	Input,
	Output,
	PLATFORM_ID,
	signal,
	WritableSignal,
} from '@angular/core';
import { TableActionModel, TableHeader } from '../../../../core/models/ui/table';
import { SortOrder, TableColumnType, TagColor } from '../../../../core/models/ui/enum';
import { Tag } from '../tag/tag';
import { format } from 'date-fns';
import { DATE_FORMATS } from '../../../../core/constants/general.constants';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer } from '@angular/platform-browser';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ProgressBar } from '../../charts/progress-bar/progress-bar';
import { PercentagePipe } from '../../../../core/pipes/percentage-pipe';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-table',
	imports: [
		FormsModule,
		ReactiveFormsModule,
		RouterModule,
		Tag,
		ProgressBar,
		PercentagePipe,
		NgbDropdownModule,
	],
	templateUrl: './table.html',
	styleUrl: './table.scss',
})
export class Table {
	@Input() tableTitle: string = 'table-title';
	@Input() headers: TableHeader[] = [];
	@Input() data: any[] = [];
	@Input() withMultipleSelection: boolean = false;
	@Input() withNumbering: boolean = false;
	@Input() withPinning: boolean = false;
	@Input() checkPinKey: string | null = null;
	@Input() pinKey: string = 'isPinned';
	@Input() pageSize: number = 15;
	@Input() currentPage: number = 1;
	@Input() totalItems: number = 15;
	@Input() actions: TableActionModel[] = [];
	@Input() isRowClickable: boolean = false;
	@Input() onRowClick: (item: any) => void;
	@Output() pageChangeEmitter = new EventEmitter<number>();
	@Output() pageSizeChangeEmitter = new EventEmitter<number>();
	@Output() sortChangeEmitter = new EventEmitter<TableHeader>();
	@Output() checkboxChangeEmitter = new EventEmitter<any>();
	@Output() pinEmitter = new EventEmitter<any>();

	totalPages: number = 1;
	Math = Math;
	TableColumnType = TableColumnType;
	SortOrder = SortOrder;
	caretUpMarkup: WritableSignal<string | null> = signal(null);
	caretDownMarkup: WritableSignal<string | null> = signal(null);
	caretLeftMarkup: WritableSignal<string | null> = signal(null);
	caretRightMarkup: WritableSignal<string | null> = signal(null);
	pageSizeOptions: number[] = [15, 30, 50, 100];
	dom: HTMLDetailsElement | null = null;

	constructor(
		private http: HttpClient,
		private sanitizer: DomSanitizer,
		private router: Router,
		@Inject(PLATFORM_ID) private platform: Object
	) {}

	ngOnInit() {
		this.setIconPath();

		this.totalPages = Math.ceil(this.totalItems / this.pageSize) || 1;
	}

	ngOnChanges() {
		this.totalPages = Math.ceil(this.totalItems / this.pageSize) || 1;
	}

	ngAfterViewInit() {
		if (isPlatformBrowser(this.platform)) {
			this.dom = document.getElementById('pagination-' + this.tableTitle) as HTMLDetailsElement;
		}
	}

	removeOpenAttribute() {
		if (this.dom && this.dom.hasAttribute('open')) {
			this.dom.removeAttribute('open');
		}
	}

	setIconPath() {
		const caretUpIconPath = 'assets/images/caret-up-full.svg';
		const caretDownIconPath = 'assets/images/caret-down-full.svg';
		const caretLeftIconPath = 'assets/images/caret-left.svg';
		const caretRightIconPath = 'assets/images/caret-right.svg';

		this.http.get(caretUpIconPath, { responseType: 'text' }).subscribe((svg) => {
			this.caretUpMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg) as string);
		});

		this.http.get(caretDownIconPath, { responseType: 'text' }).subscribe((svg) => {
			this.caretDownMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg) as string);
		});

		this.http.get(caretLeftIconPath, { responseType: 'text' }).subscribe((svg) => {
			this.caretLeftMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg) as string);
		});

		this.http.get(caretRightIconPath, { responseType: 'text' }).subscribe((svg) => {
			this.caretRightMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg) as string);
		});
	}

	getTagColor(header: TableHeader, value: string): TagColor {
		return header.tags?.find((tag) => tag.label === value)?.color || TagColor.grey;
	}

	getActionLabel(action: TableActionModel, item: any): string {
		return typeof action.label === 'function' ? action.label(item) : (action.label ?? '');
	}

	formatTableData(header: TableHeader, value: any): string {
		if (value === null || value === undefined) return '-';

		switch (header.type) {
			case TableColumnType.date:
				return format(value, DATE_FORMATS.display.default);
			case TableColumnType.currency:
				return `RM ${value.toLocaleString()}`;
			default:
				return value;
		}
	}

	sort(header: TableHeader) {
		if (!header.sortable) return;

		// reset sortOrder for other headers
		this.headers.forEach((h) => {
			if (h.key !== header.key && h.sortable) {
				h.sortOrder = SortOrder.none;
			}
		});

		if (header.sortOrder === SortOrder.none) {
			header.sortOrder = SortOrder.asc;
		} else if (header.sortOrder === SortOrder.asc) {
			header.sortOrder = SortOrder.desc;
		} else {
			header.sortOrder = SortOrder.asc;
		}

		this.sortChangeEmitter.emit(header);
	}

	changePage() {
		if (this.currentPage < 1) this.currentPage = 1;
		if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;

		this.pageChangeEmitter.emit(this.currentPage);
	}

	changePageSize(pageSize: number) {
		this.removeOpenAttribute();
		this.pageSizeChangeEmitter.emit(pageSize);
	}

	onCheckboxChange(item: any) {
		this.checkboxChangeEmitter.emit(item);
	}

	@HostListener('document:click', ['$event'])
	onClick(event: Event) {
		if (this.dom && !this.dom.contains(event.target as Node)) {
			this.removeOpenAttribute();
		}
	}

	togglePin(item: any) {
		this.pinEmitter.emit(item);
	}
}
