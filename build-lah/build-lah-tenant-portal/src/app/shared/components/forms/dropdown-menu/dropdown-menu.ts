import {
	Component,
	ElementRef,
	EventEmitter,
	HostListener,
	Inject,
	Input,
	Output,
	PLATFORM_ID,
	QueryList,
	signal,
	ViewChildren,
	WritableSignal,
} from '@angular/core';
import { DropdownMenuOption } from '../../../../core/models/ui/dropdown-menu';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-dropdown-menu',
	imports: [CommonModule, NgbDropdownModule],
	templateUrl: './dropdown-menu.html',
	styleUrl: './dropdown-menu.scss',
})
export class DropdownMenu {
	@Input() label: string = 'Dropdown';
	@Input() options: DropdownMenuOption[] = [];
	@Input() paddingSize: 'small' | 'medium' | 'large' | 'full' = 'small';
	@Input() fullWidth: boolean = false;
	@Input() patchIndex: number | null = null;
	@Input() isRoundedFull: boolean = false;
	@Input() withPlaceholder: boolean = true;
	@Input() withBorder: boolean = true;
	@Output() select = new EventEmitter<any>();

	@ViewChildren('optionBtn') optionBtns!: QueryList<ElementRef<HTMLButtonElement>>;

	selectedOption: WritableSignal<DropdownMenuOption | null> = signal(null);
	formattedOptions: DropdownMenuOption[] = [];

	constructor(@Inject(PLATFORM_ID) private platform: Object) {}

	ngOnInit() {
		if (this.withPlaceholder) {
			this.formattedOptions = [{ label: this.label, value: null }, ...this.options];

			if (this.formattedOptions.length === 1) {
				this.selectedOption.set(this.formattedOptions[0]);
				return;
			}

			this.selectedOption.set(
				this.formattedOptions[this.patchIndex != null ? this.patchIndex + 1 : 0]
			);
		} else {
			this.formattedOptions = [...this.options];

			if (this.formattedOptions.length === 0) {
				return;
			}

			if (this.formattedOptions.length === 1) {
				this.selectedOption.set(this.formattedOptions[0]);
				return;
			}

			this.selectedOption.set(this.formattedOptions[this.patchIndex != null ? this.patchIndex : 0]);
		}
	}

	ngOnChanges() {
		if (this.withPlaceholder) {
			this.formattedOptions = [{ label: this.label, value: null }, ...this.options];

			this.selectedOption.set(
				this.formattedOptions[this.patchIndex != null ? this.patchIndex + 1 : 0]
			);
		} else {
			this.formattedOptions = [...this.options];

			if (this.formattedOptions.length === 0) {
				return;
			}

			this.selectedOption.set(this.formattedOptions[this.patchIndex != null ? this.patchIndex : 0]);
		}
	}

	selectItem(item: DropdownMenuOption) {
		this.selectedOption.set(item);
		this.select.emit(item.value);
	}

	onDropdownKeyDown(event: KeyboardEvent) {
		const key = event.key.toLowerCase();
		if (key.length === 1 && /^[a-z0-9]$/.test(key)) {
			const idx = this.formattedOptions.findIndex((opt) => opt.label.toLowerCase().startsWith(key));
			if (idx >= 0 && this.optionBtns && this.optionBtns.toArray()[idx]) {
				this.optionBtns.toArray()[idx].nativeElement.scrollIntoView({ block: 'nearest' });
				// Optionally: set focus for accessibility
				this.optionBtns.toArray()[idx].nativeElement.focus();
				event.preventDefault();
			}
		}
	}

	clearSelection() {
		this.selectedOption.set(this.formattedOptions[0]);
	}
}
