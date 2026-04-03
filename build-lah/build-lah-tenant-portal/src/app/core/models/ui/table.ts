import { DropdownMenuOption, TagDropdownMenuOption } from './dropdown-menu';
import { EditableTableInputType, SortOrder, TableColumnType, TagColor } from './enum';

export interface TableHeader {
	label: string;
	key: string;
	key2?: string; // For multiLine type
	type: TableColumnType;
	sortable: boolean;
	sortProperty?: string;
	sortOrder: SortOrder;
	// For Tag type
	tags?: TableTagModel[];
	// For Enum type
	enumDescription?: any;
	// For Progress type
	progress?: TableProgressModel;
	isEditable?: boolean;
	selectOptions?: DropdownMenuOption[];
	editFunction?: (item: any) => void;
}

export interface EditableTableHeader {
	label: string;
	key: string;
	type: EditableTableInputType;
	tags?: TableTagModel[];
	enumDescription?: any;
	isEditable: boolean;
	selectOptions?: DropdownMenuOption[];
	tagSelectOptions?: TagDropdownMenuOption[];
	editFunction?: (item: any) => void;
}

export interface TableTagModel {
	label: string;
	color: TagColor;
}

export interface TableActionModel {
	label?: string | ((item: any) => string);
	icon?: string;
	isDeleteAction?: boolean;
	isVisible?: (item: any) => boolean;
	onClick: (item: any) => void;
}

export interface TableProgressModel {
	label: string;
	value: number;
	max: number;
}
