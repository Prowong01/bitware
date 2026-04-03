import { Component, Input } from '@angular/core';
import { NgbProgressbarModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-progress-bar',
	imports: [NgbProgressbarModule],
	templateUrl: './progress-bar.html',
	styleUrl: './progress-bar.scss',
})
export class ProgressBar {
	@Input() value: number = 30;
	@Input() max: number = 100;
	@Input() type: 'one' | 'two' | 'three' = 'one';
	@Input() showPercentage: boolean = false;
	@Input() height: string = '1rem';

	percentValue: number = 0;

	ngOnChanges() {
		this.percentValue = (this.value / this.max) * 100;
	}

	ngOnInit() {
		this.percentValue = (this.value / this.max) * 100;
	}
}
