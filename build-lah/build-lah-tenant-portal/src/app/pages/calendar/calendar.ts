import { Component } from '@angular/core';
import { CommunicationService } from '../../core/services/communication.service';
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, EventInput } from '@fullcalendar/core/index.js';
import dayGridPlugin from '@fullcalendar/daygrid';

@Component({
	selector: 'app-calendar',
	imports: [FullCalendarModule],
	templateUrl: './calendar.html',
	styleUrl: './calendar.scss',
})
export class Calendar {
	// ==================== Route & State ====================
	protected title = 'Calendar';

	// ==================== Data & State / Data Maps ====================
	events: EventInput[] = [
		{
			id: '1',
			allDay: false,
			start: new Date('2025-12-10T10:00:00'),
			end: new Date('2025-12-10T12:00:00'),
		},
	];

	calendarOptions: CalendarOptions = {
		firstDay: 1,
		initialView: 'dayGridMonth',
		plugins: [dayGridPlugin],
		events: this.events,
	};

	constructor(private communicationService: CommunicationService) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);
	}
}
