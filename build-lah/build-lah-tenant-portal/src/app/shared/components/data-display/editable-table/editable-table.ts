import {
	Component,
	EventEmitter,
	HostListener,
	Inject,
	Input,
	Output,
	PLATFORM_ID,
	signal,
	WritableSignal,
} from '@angular/core';
import { EditableTableHeader } from '../../../../core/models/ui/table';
import {
	EditableTableInputType,
	FormInputType,
	SortOrder,
	TableColumnType,
	TagColor,
} from '../../../../core/models/ui/enum';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Tag } from '../tag/tag';
import { ProgressBar } from '../../charts/progress-bar/progress-bar';
import { PercentagePipe } from '../../../../core/pipes/percentage-pipe';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { format } from 'date-fns';
import { DATE_FORMATS } from '../../../../core/constants/general.constants';
import { isPlatformBrowser } from '@angular/common';
import { Datepicker } from '../../forms/datepicker/datepicker';
import { DropdownMenu } from '../../forms/dropdown-menu/dropdown-menu';
import { TagDropdownMenu } from '../../forms/tag-dropdown-menu/tag-dropdown-menu';
import { FormInput } from '../../forms/form-input/form-input';

@Component({
	selector: 'app-editable-table',
	imports: [
		FormsModule,
		ReactiveFormsModule,
		RouterModule,
		Tag,
		NgbDropdownModule,
		DropdownMenu,
		TagDropdownMenu,
		FormInput,
		Datepicker,
	],
	templateUrl: './editable-table.html',
	styleUrl: './editable-table.scss',
})
export class EditableTable {
	@Input() tableTitle: string = 'table-title';
	@Input() headers: EditableTableHeader[] = [];
	@Input() data: any[] = [];
	@Input() withMultipleSelection: boolean = false;
	@Input() withNumbering: boolean = false;
	@Input() pageSize: number = 15;
	@Input() currentPage: number = 1;
	@Input() totalItems: number = 15;
	@Input() isPaginationDisabled: boolean = false;
	@Output() pageChangeEmitter = new EventEmitter<number>();
	@Output() pageSizeChangeEmitter = new EventEmitter<number>();
	// @Output() sortChangeEmitter = new EventEmitter<EditableTableHeader>();
	@Output() checkboxChangeEmitter = new EventEmitter<any>();

	totalPages: number = 1;
	caretUpMarkup: WritableSignal<string | null> = signal(null);
	caretDownMarkup: WritableSignal<string | null> = signal(null);
	caretLeftMarkup: WritableSignal<string | null> = signal(null);
	caretRightMarkup: WritableSignal<string | null> = signal(null);
	pageSizeOptions: number[] = [15, 30, 50, 100];
	dom: HTMLDetailsElement | null = null;

	Math = Math;
	EditableTableInputType = EditableTableInputType;
	FormInputType = FormInputType;
	// SortOrder = SortOrder;

	constructor(
		private http: HttpClient,
		private sanitizer: DomSanitizer,
		@Inject(PLATFORM_ID) private platform: Object
	) {}

	ngOnInit() {
		this.setIconPath();

		this.addIsInput();

		this.totalPages = Math.ceil(this.totalItems / this.pageSize) || 1;
	}

	ngOnChanges() {
		this.addIsInput();
		this.totalPages = Math.ceil(this.totalItems / this.pageSize) || 1;
	}

	ngAfterViewInit() {
		if (isPlatformBrowser(this.platform)) {
			this.dom = document.getElementById('pagination-' + this.tableTitle) as HTMLDetailsElement;
		}
	}

	addIsInput() {
		this.headers.forEach((header) => {
			this.data.forEach((item) => {
				if (header.isEditable && this.checkManualClickRequired(header.type)) {
					item[header.key] = {
						value: item[header.key],
						isInput: false,
					};
				}
			});
		});
	}

	checkManualClickRequired(type: EditableTableInputType): boolean {
		return (
			type === EditableTableInputType.default ||
			type === EditableTableInputType.number ||
			type === EditableTableInputType.long ||
			type === EditableTableInputType.currency
		);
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

	// sort(header: TableHeader) {
	// 	if (!header.sortable) return;

	// 	// reset sortOrder for other headers
	// 	this.headers.forEach((h) => {
	// 		if (h.key !== header.key && h.sortable) {
	// 			h.sortOrder = SortOrder.none;
	// 		}
	// 	});

	// 	if (header.sortOrder === SortOrder.none) {
	// 		header.sortOrder = SortOrder.asc;
	// 	} else if (header.sortOrder === SortOrder.asc) {
	// 		header.sortOrder = SortOrder.desc;
	// 	} else {
	// 		header.sortOrder = SortOrder.asc;
	// 	}

	// 	this.sortChangeEmitter.emit(header);
	// }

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

	removeOpenAttribute() {
		if (this.dom && this.dom.hasAttribute('open')) {
			this.dom.removeAttribute('open');
		}
	}

	getTagColor(header: EditableTableHeader, value: string): TagColor {
		return header.tags?.find((tag) => tag.label === value)?.color || TagColor.grey;
	}

	formatTableData(header: EditableTableHeader, value: any): string {
		if (value === null || value === undefined || value.toString().trim() === '') return '-';

		switch (header.type) {
			case EditableTableInputType.date:
				return format(value, DATE_FORMATS.display.default);
			case EditableTableInputType.currency:
				return `RM ${value.toLocaleString()}`;
			default:
				console.log(value);
				return value;
		}
	}

	onDateSelect(date: Date, item: any, header: EditableTableHeader) {
		item[header.key] = date;

		header.editFunction?.(item);
	}

	onConfirmEdit(item: any, header: EditableTableHeader) {
		item[header.key].isInput = false;
		header.editFunction?.(item);
	}

	getPatchDate(item: any, header: EditableTableHeader) {
		if (!item[header.key]) {
			return null;
		}

		return new Date(item[header.key]);
	}

	@HostListener('document:click', ['$event'])
	onClick(event: Event) {
		if (this.dom && !this.dom.contains(event.target as Node)) {
			this.removeOpenAttribute();
		}
	}

	getPatchIndex(item: any, header: EditableTableHeader): number {
		const value = item[header.key];
		const index = header.selectOptions?.findIndex(
			(option) => option.value.toString() === value.toString()
		);
		return index !== undefined ? index : -1;
	}

	getTagPatchIndex(item: any, header: EditableTableHeader): number {
		const value = item[header.key];
		const index = header.tagSelectOptions?.findIndex(
			(option) => option.value.toString() === value.toString()
		);
		return index !== undefined ? index : -1;
	}

	selectItem(value: any, item: any, header: EditableTableHeader) {
		item[header.key] = value;
		header.editFunction?.(item);
	}
}
