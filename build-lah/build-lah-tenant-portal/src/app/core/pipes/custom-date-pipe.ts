import { Pipe, PipeTransform } from '@angular/core';
import { format } from 'date-fns';
import { DATE_FORMATS } from '../constants/general.constants';

@Pipe({
	name: 'customDate',
})
export class CustomDatePipe implements PipeTransform {
	transform(value: Date, customFormat: string = DATE_FORMATS.display.default): string {
		if (!value) return 'N/A';
		return format(value, customFormat);
	}
}
