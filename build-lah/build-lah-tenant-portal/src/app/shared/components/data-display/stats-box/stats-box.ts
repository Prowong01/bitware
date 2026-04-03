import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, Input, signal, WritableSignal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { PercentagePipe } from '../../../../core/pipes/percentage-pipe';

@Component({
	selector: 'app-stats-box',
	imports: [PercentagePipe],
	templateUrl: './stats-box.html',
	styleUrl: './stats-box.scss',
})
export class StatsBox {
	@Input() title: string = 'Title';
	@Input() value: number = 0;
	@Input() isValuePercentage: boolean = false;
	@Input() percentageChange: number = 0;
	@Input() colorScheme: 'light' | 'dark' = 'light';

	iconPath: string | null = null;
	svgMarkup: WritableSignal<SafeHtml | null> = signal(null);

	constructor(private http: HttpClient, private sanitizer: DomSanitizer) {}

	ngOnInit() {
		this.setIconPath();
	}

	private setIconPath() {
		if (this.percentageChange > 0) {
			this.iconPath = 'assets/images/caret-up-full.svg';
		} else if (this.percentageChange < 0) {
			this.iconPath = 'assets/images/caret-down-full.svg';
		}

		if (this.iconPath) {
			this.http.get(this.iconPath, { responseType: 'text' }).subscribe((svg) => {
				this.svgMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg));
			});
		}
	}
}
