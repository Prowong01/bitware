import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, Input, Output, signal, WritableSignal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
	selector: 'app-auth-header',
	imports: [],
	templateUrl: './auth-header.html',
	styleUrl: './auth-header.scss',
})
export class AuthHeader {
	@Input() isBackButtonVisible: boolean = false;
	@Output() onBackButtonClick = new EventEmitter<void>();

	caretLeftMarkup: WritableSignal<string | null> = signal(null);

	constructor(private http: HttpClient, private sanitizer: DomSanitizer) {}

	ngOnInit() {
		this.setIconPath();
	}

	setIconPath() {
		const caretLeftIconPath = 'assets/images/caret-left.svg';

		this.http.get(caretLeftIconPath, { responseType: 'text' }).subscribe((svg) => {
			this.caretLeftMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg) as string);
		});
	}
}
