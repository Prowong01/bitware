import { Pipe, PipeTransform } from '@angular/core';
import { NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';

@Pipe({
	name: 'customTime',
})
export class CustomTimePipe implements PipeTransform {
	transform(value: NgbTimeStruct): string | null {
		if (!value) return null;

		const hour = value.hour.toString().padStart(2, '0');
		const minute = value.minute.toString().padStart(2, '0');

		const hourNum = value.hour;
		const ampm = hourNum >= 12 ? 'PM' : 'AM';
		const hour12 = (hourNum % 12 || 12).toString().padStart(2, '0');
		return `${hour12}:${minute} ${ampm}`;
	}
}
