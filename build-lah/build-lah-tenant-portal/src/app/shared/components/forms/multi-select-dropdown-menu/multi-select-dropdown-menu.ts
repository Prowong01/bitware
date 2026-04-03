import {
	Component,
	ElementRef,
	EventEmitter,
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
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';

@Component({
	selector: 'app-multi-select-dropdown-menu',
	imports: [CommonModule, NgbDropdownModule],
	templateUrl: './multi-select-dropdown-menu.html',
	styleUrl: './multi-select-dropdown-menu.scss',
})
export class MultiSelectDropdownMenu {
	@Input() label: string = 'Multi-Select Dropdown';
	@Input() options: DropdownMenuOption[] = [];
	@Input() paddingSize: 'small' | 'medium' | 'large' | 'full' = 'small';
	@Input() fullWidth: boolean = false;
	@Input() patchData: DropdownMenuOption[] = [];
	@Input() isRoundedFull: boolean = false;
	@Input() allowReset: boolean = false;
	@Output() select = new EventEmitter<any>();

	@ViewChildren('optionBtn') optionBtns!: QueryList<ElementRef<HTMLButtonElement>>;

	selectedOptions: WritableSignal<DropdownMenuOption[]> = signal([]);

	constructor(@Inject(PLATFORM_ID) private platform: Object) {}

	ngOnInit() {}

	ngOnChanges() {
		if (this.patchData && this.patchData.length > 0) {
			this.selectedOptions.set(this.patchData);
		}

		if (this.allowReset) {
			this.selectedOptions.set(this.patchData ?? []);
		}
	}

	selectItem(item: DropdownMenuOption) {
		this.selectedOptions.set([...this.selectedOptions(), item]);
		this.select.emit(this.selectedOptions().map((opt) => opt.value));
	}

	onDropdownKeyDown(event: KeyboardEvent) {
		const key = event.key.toLowerCase();
		if (key.length === 1 && /^[a-z0-9]$/.test(key)) {
			const idx = this.options.findIndex((opt) => opt.label.toLowerCase().startsWith(key));
			if (idx >= 0 && this.optionBtns && this.optionBtns.toArray()[idx]) {
				this.optionBtns.toArray()[idx].nativeElement.scrollIntoView({ block: 'nearest' });
				// Optionally: set focus for accessibility
				this.optionBtns.toArray()[idx].nativeElement.focus();
				event.preventDefault();
			}
		}
	}

	filterOptions(options: DropdownMenuOption[]): DropdownMenuOption[] {
		if (options.length === 0) return [];

		const selectedValues = this.selectedOptions().map((opt) => opt.value);
		return options.filter((opt) => !selectedValues.includes(opt.value));
	}

	removeOption(index: number) {
		const currentOptions = this.selectedOptions();
		currentOptions.splice(index, 1);
		this.selectedOptions.set([...currentOptions]);
		this.select.emit(this.selectedOptions().map((opt) => opt.value));
	}

	clearSelection() {
		this.selectedOptions.set([]);
	}
}
