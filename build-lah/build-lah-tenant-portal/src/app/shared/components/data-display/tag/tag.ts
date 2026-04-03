import { Component, Input } from '@angular/core';
import { TagColor } from '../../../../core/models/ui/enum';
import { CommonModule } from '@angular/common';

@Component({
	selector: 'app-tag',
	imports: [CommonModule],
	templateUrl: './tag.html',
	styleUrl: './tag.scss',
})
export class Tag {
	@Input() text: string = 'Tag';
	@Input() color: TagColor = TagColor.grey;

	TagColor = TagColor;
}
