import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
	Component,
	EventEmitter,
	HostListener,
	inject,
	Inject,
	Input,
	Output,
	PLATFORM_ID,
	signal,
	WritableSignal,
} from '@angular/core';
import {
	NgbDropdownModule,
	NgbTimepicker,
	NgbTimepickerModule,
	NgbTimeStruct,
} from '@ng-bootstrap/ng-bootstrap';
import { CustomTimePipe } from '../../../../core/pipes/custom-time-pipe';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
	selector: 'app-timepicker',
	imports: [
		NgbTimepickerModule,
		CommonModule,
		CustomTimePipe,
		NgbDropdownModule,
		FormsModule,
		ReactiveFormsModule,
	],
	templateUrl: './timepicker.html',
	styleUrl: './timepicker.scss',
})
export class Timepicker {
	@Input() label: string;
	@Input() paddingSize: 'small' | 'medium' | 'large' | 'full' = 'small';
	@Input() fullWidth: boolean = true;
	@Input() isRoundedFull: boolean = false;
	@Input() patchData: string | null = null;
	@Output() select = new EventEmitter<any>();

	timepickerSubscription: Subscription;
	dom: HTMLDetailsElement | null = null;
	time: FormControl<NgbTimeStruct | null> = new FormControl(null);

	constructor(@Inject(PLATFORM_ID) private platform: Object) {}

	ngOnInit() {
		if (this.patchData) {
			const timeParts = this.patchData.split(':').map((part) => parseInt(part, 10));
			this.time.setValue({
				hour: timeParts[0],
				minute: timeParts[1],
				second: timeParts.length > 2 ? timeParts[2] : 0,
			});
		} else {
			this.time.setValue({
				hour: 12,
				minute: 0,
				second: 0,
			});
			this.onTimeSelection();
		}

		this.timepickerSubscription = this.time.valueChanges.subscribe((time) => {
			this.onTimeSelection();
		});
	}

	ngOnChanges() {
		if (this.patchData) {
			const timeParts = this.patchData.split(':').map((part) => parseInt(part, 10));
			this.time.setValue({
				hour: timeParts[0],
				minute: timeParts[1],
				second: timeParts.length > 2 ? timeParts[2] : 0,
			});
		} else {
			this.time.setValue({
				hour: 12,
				minute: 0,
				second: 0,
			});
			this.onTimeSelection();
		}
	}

	ngAfterViewInit() {
		if (isPlatformBrowser(this.platform)) {
			this.dom = document.getElementById('timepicker-' + this.label) as HTMLDetailsElement;
		}
	}

	ngOnDestroy() {
		this.timepickerSubscription?.unsubscribe();
	}

	removeOpenAttribute() {
		if (this.dom && this.dom.hasAttribute('open')) {
			this.dom.removeAttribute('open');
		}
	}

	onTimeSelection() {
		this.select.emit(this.convertToTimespan(this.time.value));
		this.removeOpenAttribute();
	}

	convertToTimespan(time: NgbTimeStruct): string {
		if (!time) return null;

		const hour = time.hour.toString().padStart(2, '0');
		const minute = time.minute.toString().padStart(2, '0');
		const second = (time.second ?? 0).toString().padStart(2, '0');

		return `${hour}:${minute}:${second}`;
	}

	@HostListener('document:click', ['$event'])
	onClick(event: Event) {
		if (this.dom && !this.dom.contains(event.target as Node)) {
			this.removeOpenAttribute();
		}
	}

	clearTime() {
		this.time.setValue(null);
	}
}
