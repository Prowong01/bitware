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
import {
	DropdownMenuOption,
	TagDropdownMenuOption,
} from '../../../../core/models/ui/dropdown-menu';
import { CommonModule } from '@angular/common';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { Tag } from '../../data-display/tag/tag';
import { TagColor } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-tag-dropdown-menu',
	imports: [CommonModule, NgbDropdownModule, Tag],
	templateUrl: './tag-dropdown-menu.html',
	styleUrl: './tag-dropdown-menu.scss',
})
export class TagDropdownMenu {
	@Input() label: string = 'Dropdown';
	@Input() options: TagDropdownMenuOption[] = [];
	@Input() paddingSize: 'small' | 'medium' | 'large' | 'full' = 'small';
	@Input() fullWidth: boolean = false;
	@Input() patchIndex: number | null = null;
	@Input() isRoundedFull: boolean = false;
	@Input() withPlaceholder: boolean = true;
	@Input() withBorder: boolean = true;
	@Output() select = new EventEmitter<any>();

	@ViewChildren('optionBtn') optionBtns!: QueryList<ElementRef<HTMLButtonElement>>;

	selectedOption: WritableSignal<TagDropdownMenuOption | null> = signal(null);
	formattedOptions: TagDropdownMenuOption[] = [];

	constructor(@Inject(PLATFORM_ID) private platform: Object) {}

	ngOnInit() {
		if (this.withPlaceholder) {
			this.formattedOptions = [
				{ color: TagColor.grey, label: this.label, value: null },
				...this.options,
			];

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
			this.formattedOptions = [
				{ color: TagColor.grey, label: this.label, value: null },
				...this.options,
			];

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

	selectItem(item: TagDropdownMenuOption) {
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
