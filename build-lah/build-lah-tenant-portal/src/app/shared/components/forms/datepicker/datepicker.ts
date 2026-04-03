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
	selector: 'app-datepicker',
	imports: [CommonModule, NgbDatepickerModule, CustomDatePipe, NgbDropdownModule],
	templateUrl: './datepicker.html',
	styleUrl: './datepicker.scss',
})
export class Datepicker {
	@Input() label: string;
	@Input() paddingSize: 'small' | 'medium' | 'large' | 'full' = 'small';
	@Input() fullWidth: boolean = true;
	@Input() isRoundedFull: boolean = false;
	@Input() patchData: Date | null = null;
	@Input() withBorder: boolean = true;
	@Output() select = new EventEmitter<any>();

	dom: HTMLDetailsElement | null = null;
	calendar = inject(NgbCalendar);
	hoveredDate: NgbDate | null = null;
	date: WritableSignal<NgbDate | null> = signal(null);

	constructor(@Inject(PLATFORM_ID) private platform: Object) {}

	ngOnInit() {
		if (this.patchData) {
			this.date.set(
				new NgbDate(
					this.patchData.getFullYear(),
					this.patchData.getMonth() + 1,
					this.patchData.getDate()
				)
			);
		}
	}

	ngOnChanges() {
		if (this.patchData) {
			this.date.set(
				new NgbDate(
					this.patchData.getFullYear(),
					this.patchData.getMonth() + 1,
					this.patchData.getDate()
				)
			);
		}
	}

	ngAfterViewInit() {
		if (isPlatformBrowser(this.platform)) {
			this.dom = document.getElementById('datepicker-' + this.label) as HTMLDetailsElement;
		}
	}

	removeOpenAttribute() {
		if (this.dom && this.dom.hasAttribute('open')) {
			this.dom.removeAttribute('open');
		}
	}

	onDateSelection(date: NgbDate) {
		this.date.set(date);
		this.select.emit(this.convertToDate(this.date()));
		this.removeOpenAttribute();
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
		this.date.set(null);
	}
}
