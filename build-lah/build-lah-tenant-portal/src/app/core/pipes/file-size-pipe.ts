import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'fileSize',
})
export class FileSizePipe implements PipeTransform {
	transform(value: number): string {
		if (value === null || value === undefined) {
			return '0 MB';
		}

		const units = ['B', 'KB', 'MB', 'GB'];
		let size = value;
		let unitIndex = 0;

		while (size >= 1024 && unitIndex < units.length - 1) {
			size /= 1024;
			unitIndex++;
		}

		if (unitIndex === 0) {
			return `${Math.round(size)} ${units[unitIndex]}`;
		}
		return `${size.toLocaleString(undefined, {
			minimumFractionDigits: 0,
			maximumFractionDigits: 2,
		})} ${units[unitIndex]}`;
	}
}
