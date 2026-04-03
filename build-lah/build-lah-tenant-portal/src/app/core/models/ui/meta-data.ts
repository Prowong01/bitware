import { TableColumnType } from './enum';
import { TableTagModel } from './table';

export interface MetaDataDetails {
	type: TableColumnType;
	label: string;
	value: any;
	enumDescription?: any;
	tags?: TableTagModel[];
}
