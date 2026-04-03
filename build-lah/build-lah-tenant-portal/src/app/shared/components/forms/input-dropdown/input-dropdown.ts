import {
	Component,
	ElementRef,
	EventEmitter,
	Input,
	Output,
	QueryList,
	signal,
	ViewChild,
	ViewChildren,
	WritableSignal,
} from '@angular/core';
import { DropdownMenuOption } from '../../../../core/models/ui/dropdown-menu';
import { NgbDropdown, NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-input-dropdown',
	imports: [NgbDropdown, ReactiveFormsModule, NgbDropdownModule, FormsModule],
	templateUrl: './input-dropdown.html',
	styleUrl: './input-dropdown.scss',
})
export class InputDropdown {
	@Input() label: string = 'Dropdown';
	@Input() options: DropdownMenuOption[] = [];
	@Input() paddingSize: 'small' | 'medium' | 'large' | 'full' = 'small';
	@Input() fullWidth: boolean = false;
	@Input() patchIndex: number | null = null;
	@Input() isRoundedFull: boolean = false;
	@Input() withPlaceholder: boolean = true;
	@Input() customFormControlName: string = '';
	@Input() placeholder: string = 'Placeholder';
	@Input() required: boolean = false;
	@Input() customFormControl: FormControl;
	@Input() isPassValue: boolean = true;

	@Output() onSelect = new EventEmitter<any>();

	@ViewChildren('optionBtn') optionBtns!: QueryList<ElementRef<HTMLButtonElement>>;
	@ViewChild('dropdown') dropdown!: NgbDropdown;
	@ViewChild('inputSelectInput') inputSelectInput!: ElementRef<HTMLInputElement>;

	selectedOption: WritableSignal<DropdownMenuOption | null> = signal(null);
	filteredOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	dataSubscription: Subscription;
	isSelecting: boolean = false;

	FormInputType = FormInputType;

	ngOnChanges() {
		this.dataSubscription?.unsubscribe();

		this.dataSubscription = this.customFormControl.valueChanges.subscribe((value) => {
			if (this.isSelecting) {
				return;
			}

			if (value === '') {
				this.filteredOptions.set(this.options);
				this.dropdown.close();
				return;
			}

			this.filteredOptions.set(
				this.options.filter((option) => option.label?.toLowerCase().includes(value?.toLowerCase()))
			);

			if (
				this.filteredOptions().length > 0 &&
				this.inputSelectInput.nativeElement === document.activeElement
			) {
				this.dropdown.open();
			} else {
				this.dropdown.close();
			}
		});
	}

	ngOnDestroy() {
		if (this.dataSubscription) {
			this.dataSubscription.unsubscribe();
		}
	}

	selectItem(item: DropdownMenuOption) {
		this.isSelecting = true;

		this.selectedOption.set(item);
		this.onSelect.emit(item);
		this.customFormControl.setValue(this.isPassValue ? item.value : item.label);
		this.dropdown.close();

		this.isSelecting = false;
	}

	focusOutInput() {
		if (this.selectedOption() && this.customFormControl.value !== this.selectedOption().label) {
			this.selectedOption.set(null);
			this.onSelect.emit(null);
		}
	}
}
