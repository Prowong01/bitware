import { CommonModule } from '@angular/common';
import {
	Component,
	ElementRef,
	EventEmitter,
	Input,
	Output,
	SimpleChanges,
	ViewChild,
} from '@angular/core';

@Component({
	selector: 'app-tab',
	imports: [CommonModule],
	templateUrl: './tab.html',
	styleUrl: './tab.scss',
})
export class Tab {
	@Input() tabNames: string[];
	@Input() activeTabIndex: number = 0;
	@Output() tabSelected = new EventEmitter<number>();

	@ViewChild('tabContainer') tabContainer!: ElementRef<HTMLDivElement>;
	@ViewChild('tabBg') tabBg!: ElementRef<HTMLDivElement>;

	ngOnInit() {
		// this.activeTabIndex = 0; // Default to the first tab
	}

	ngAfterViewInit() {
		this.tabContainer.nativeElement.style.gridTemplateColumns = `repeat(${this.tabNames.length}, minmax(0, 1fr))`;
		this.tabBg.nativeElement.style.width = `${100 / this.tabNames.length}%`;
		this.tabBg.nativeElement.style.transform = `translateX(${this.activeTabIndex * 100}%)`;
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes['activeTabIndex'] && !changes['activeTabIndex'].firstChange) {
			this.tabBg.nativeElement.style.transform = `translateX(${this.activeTabIndex * 100}%)`;
		}
	}

	isActiveTab(index: number): boolean {
		return this.activeTabIndex === index;
	}

	selectTab(index: number): void {
		this.activeTabIndex = index;
		this.tabBg.nativeElement.style.transform = `translateX(${index * 100}%)`;
		this.tabSelected.emit(index);
	}
}
