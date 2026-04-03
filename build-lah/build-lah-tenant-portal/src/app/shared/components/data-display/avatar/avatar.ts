import { Component, Input } from '@angular/core';

@Component({
	selector: 'app-avatar',
	imports: [],
	templateUrl: './avatar.html',
	styleUrl: './avatar.scss',
})
export class Avatar {
	@Input() imageUrl: string | null = null;
	@Input() userName: string = '';
}
