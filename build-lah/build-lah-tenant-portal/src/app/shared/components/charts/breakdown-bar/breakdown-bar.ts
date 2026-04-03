import { Component, Input, signal, WritableSignal } from '@angular/core';
import { BreakdownBarModel } from '../../../../core/models/ui/breakdown-bar';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { PercentagePipe } from '../../../../core/pipes/percentage-pipe';
import { CommonModule } from '@angular/common';
import { TagColor } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-breakdown-bar',
	imports: [PercentagePipe, CommonModule],
	templateUrl: './breakdown-bar.html',
	styleUrl: './breakdown-bar.scss',
})
export class BreakdownBar {
	@Input() title: string = '';
	@Input() totalTitle: string = 'Total';
	@Input() totalAmount: number = 0;
	@Input() percentageChange: number = 0;
	@Input() breakdownItems: BreakdownBarModel[] = [];
	@Input() colorScheme: 'light' | 'dark' = 'light';

	iconPath: string | null = null;
	svgMarkup: WritableSignal<SafeHtml | null> = signal(null);

	TagColor = TagColor;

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
