import { Component, signal, WritableSignal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommunicationService } from '../../core/services/communication.service';

@Component({
	selector: 'app-auth-layout',
	imports: [RouterOutlet],
	templateUrl: './auth-layout.html',
	styleUrls: ['./auth-layout.scss', '../../../styles.scss'],
})
export class AuthLayout {
	isProductSignUpPage: WritableSignal<boolean> = signal(false);

	constructor(private communicationService: CommunicationService) {}

	ngOnInit(): void {
		this.communicationService.isProductSignUpPage$.subscribe((isProductSignUpPage) => {
			this.isProductSignUpPage.set(isProductSignUpPage);
		});
	}
}
