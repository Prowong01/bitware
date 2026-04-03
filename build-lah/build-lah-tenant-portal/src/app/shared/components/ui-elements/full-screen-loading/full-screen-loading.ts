import { Component, signal } from '@angular/core';
import { CommunicationService } from '../../../../core/services/communication.service';
import { Loading } from '../loading/loading';

@Component({
	selector: 'app-full-screen-loading',
	imports: [Loading],
	templateUrl: './full-screen-loading.html',
	styleUrl: './full-screen-loading.scss',
})
export class FullScreenLoading {
	show = signal(false);

	constructor(private communicationService: CommunicationService) {}

	ngOnInit() {
		this.communicationService.isFullScreenLoading$.subscribe((show) => {
			this.show.set(show);
		});
	}
}
