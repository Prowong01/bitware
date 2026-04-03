import {
	Component,
	EventEmitter,
	HostListener,
	Inject,
	inject,
	Input,
	Output,
	PLATFORM_ID,
	signal,
	WritableSignal,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
	NgbCalendar,
	NgbDate,
	NgbDatepickerModule,
	NgbDropdownModule,
} from '@ng-bootstrap/ng-bootstrap';
import { CustomDatePipe } from '../../../../core/pipes/custom-date-pipe';

@Component({
	selector: 'app-date-range-picker',
	imports: [CommonModule, NgbDatepickerModule, CustomDatePipe, NgbDropdownModule],
	templateUrl: './date-range-picker.html',
	styleUrl: './date-range-picker.scss',
})
export class DateRangePicker {
	@Input() label: string;
	@Input() paddingSize: 'small' | 'medium' | 'large' | 'full' = 'small';
	@Input() fullWidth: boolean = true;
	@Input() isRoundedFull: boolean = false;
	@Output() select = new EventEmitter<any>();

	dom: HTMLDetailsElement | null = null;
	calendar = inject(NgbCalendar);
	hoveredDate: NgbDate | null = null;
	fromDate: WritableSignal<NgbDate | null> = signal(null);
	toDate: WritableSignal<NgbDate | null> = signal(null);

	constructor(@Inject(PLATFORM_ID) private platform: Object) {}

	ngAfterViewInit() {
		if (isPlatformBrowser(this.platform)) {
			this.dom = document.getElementById('date-range-picker-' + this.label) as HTMLDetailsElement;
		}
	}

	removeOpenAttribute() {
		if (this.dom && this.dom.hasAttribute('open')) {
			this.dom.removeAttribute('open');
		}
	}

	onDateSelection(date: NgbDate) {
		if (!this.fromDate() && !this.toDate()) {
			this.fromDate.set(date);
		} else if (this.fromDate() && !this.toDate() && date.after(this.fromDate())) {
			this.toDate.set(date);
		} else {
			this.toDate.set(null);
			this.fromDate.set(date);
		}

		if (this.fromDate && this.toDate) {
			this.select.emit({
				fromDate: this.convertToDate(this.fromDate()),
				toDate: this.convertToDate(this.toDate()),
			});
			this.removeOpenAttribute();
		}
	}

	isHovered(date: NgbDate) {
		return (
			this.fromDate &&
			!this.toDate &&
			this.hoveredDate &&
			date.after(this.fromDate()) &&
			date.before(this.hoveredDate)
		);
	}

	isInside(date: NgbDate) {
		return this.toDate() && date.after(this.fromDate()) && date.before(this.toDate());
	}

	isRange(date: NgbDate) {
		return (
			date.equals(this.fromDate()) ||
			(this.toDate() && date.equals(this.toDate())) ||
			this.isInside(date) ||
			this.isHovered(date)
		);
	}

	convertToDate(date: NgbDate): Date {
		if (!date) return null;

		return new Date(date.year, date.month - 1, date.day);
	}

	@HostListener('document:click', ['$event'])
	onClick(event: Event) {
		if (this.dom && !this.dom.contains(event.target as Node)) {
			this.removeOpenAttribute();
		}
	}

	clearDate() {
		this.fromDate.set(null);
		this.toDate.set(null);
	}
}
