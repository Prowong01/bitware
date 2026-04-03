import { Component, Input } from '@angular/core';
import { AvatarModel } from '../../../../core/models/ui/avatar';
import { CommonModule } from '@angular/common';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'app-avatar-group',
	imports: [CommonModule, NgbTooltipModule],
	templateUrl: './avatar-group.html',
	styleUrl: './avatar-group.scss',
})
export class AvatarGroup {
	@Input() avatars: AvatarModel[] = [];
	@Input() size: string = 'sm'; // 'sm' | 'md' | 'lg'
}
