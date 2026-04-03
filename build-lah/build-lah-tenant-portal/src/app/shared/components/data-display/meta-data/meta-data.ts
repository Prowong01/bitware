import { Component, Input } from '@angular/core';
import { MetaDataDetails } from '../../../../core/models/ui/meta-data';
import { TableColumnType, TagColor } from '../../../../core/models/ui/enum';
import { Tag } from '../tag/tag';
import { format } from 'date-fns';
import { DATE_FORMATS } from '../../../../core/constants/general.constants';
import { TableTagModel } from '../../../../core/models/ui/table';

@Component({
	selector: 'app-meta-data',
	imports: [Tag],
	templateUrl: './meta-data.html',
	styleUrl: './meta-data.scss',
})
export class MetaData {
	@Input() data: MetaDataDetails[];

	TableColumnType = TableColumnType;

	getTagColor(tagColors: TableTagModel[], value: string): TagColor {
		return tagColors?.find((item) => item.label === value)?.color || TagColor.grey;
	}

	formatTableData(type: TableColumnType, value: any): string {
		if (value === null || value === undefined) return '-';

		switch (type) {
			case TableColumnType.date:
				return format(value, DATE_FORMATS.display.default);
			case TableColumnType.currency:
				return `RM ${value.toLocaleString()}`;
			default:
				return value;
		}
	}
}
