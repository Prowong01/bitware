import { TagColor } from './enum';

export interface DropdownMenuOption {
	label: string;
	value: any;
}

export interface TagDropdownMenuOption extends DropdownMenuOption {
	color: TagColor;
}
