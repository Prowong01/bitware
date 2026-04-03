import { Component, ContentChild, ElementRef, Input } from '@angular/core';

@Component({
	selector: 'app-vertical-timeline',
	imports: [],
	templateUrl: './vertical-timeline.html',
	styleUrl: './vertical-timeline.scss',
})
export class VerticalTimeline {
	@Input() isLast: boolean = false;
	@ContentChild('content') contentElement!: ElementRef;
}
