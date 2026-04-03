import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
	ChangeDetectorRef,
	Component,
	ElementRef,
	EventEmitter,
	Input,
	Output,
	signal,
	ViewChild,
	WritableSignal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
	selector: 'app-button',
	imports: [CommonModule],
	templateUrl: './button.html',
	styleUrl: './button.scss',
})
export class Button {
	@Input() type: 'button' | 'submit' | 'reset' = 'button';
	@Input() usage: 'add' | 'export' | 'filter' | 'search' | 'default' = 'default';
	@Input() colorScheme: 'primary' | 'secondary' | 'tertiary' = 'secondary';
	@Input() label: string = 'Button';
	@Input() disabled: boolean = false;
	@Input() loading: boolean = false;
	@Input() fullWidth: boolean = false;
	@Input() paddingSize: 'small' | 'medium' | 'large' | 'full' = 'small';
	@Input() customBackground: string | null = null;
	@Input() customTextColor: string | null = null;
	@Input() customBorder: string | null = null;
	@Output() onClick = new EventEmitter<void>();

	@ViewChild('button') buttonElement: ElementRef | null = null;

	iconPath: string | null = null;
	svgMarkup: WritableSignal<SafeHtml | null> = signal(null);

	constructor(
		private http: HttpClient,
		private sanitizer: DomSanitizer,
		private cdr: ChangeDetectorRef
	) {}

	ngOnInit() {
		this.setIconPath();
	}

	ngOnChanges() {
		this.cdr.detectChanges();
	}

	private setIconPath() {
		switch (this.usage) {
			case 'add':
				this.iconPath = 'assets/images/plus.svg';
				break;
			case 'export':
				this.iconPath = 'assets/images/export.svg';
				break;
			case 'filter':
				this.iconPath = 'assets/images/filter.svg';
				break;
			case 'search':
				this.iconPath = 'assets/images/search.svg';
				break;
			default:
				this.iconPath = null;
		}

		if (this.iconPath) {
			this.http.get(this.iconPath, { responseType: 'text' }).subscribe((svg) => {
				this.svgMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg));
			});
		}
	}
}
