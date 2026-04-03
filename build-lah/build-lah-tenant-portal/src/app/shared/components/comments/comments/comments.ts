import { Component, EventEmitter, Input, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormInput } from '../../forms/form-input/form-input';
import { FormInputType } from '../../../../core/models/ui/enum';
import { CommentMentionModel, CommentModel } from '../../../../core/models/ui/comment';
import { CustomDatePipe } from '../../../../core/pipes/custom-date-pipe';
import { DATE_FORMATS } from '../../../../core/constants/general.constants';
import { Button } from '../../ui-elements/button/button';
import { FormControl } from '@angular/forms';
import { Avatar } from '../../data-display/avatar/avatar';
import { DropdownMenuOption } from '../../../../core/models/ui/dropdown-menu';
import { AvatarGroup } from '../../data-display/avatar-group/avatar-group';
import { AvatarModel } from '../../../../core/models/ui/avatar';

@Component({
	selector: 'app-comments',
	imports: [FormInput, CustomDatePipe, Button, Avatar, AvatarGroup],
	templateUrl: './comments.html',
	styleUrl: './comments.scss',
})
export class Comments {
	@Input() title: string = 'Comments';
	@Input() data: CommentModel[] = [];
	@Input() customFormControl: FormControl<string> = new FormControl('');
	@Input() customFormControlName: string = 'comments';
	@Input() isLoading: boolean = false;
	@Input() isMentionEnabled: boolean = false;
	@Input() userDropdownOptions: DropdownMenuOption[] = [];
	@Input() customMentionFormControl: FormControl = new FormControl();
	@Input() customMentionFormControlName: string = 'mentionedUserIds';
	@Input() showFormError: boolean = false;
	@Input() isEditAllowed: boolean = true;
	@Output() addEmitter = new EventEmitter<string>();

	FormInputType = FormInputType;
	DATE_FORMATS = DATE_FORMATS;

	getAvatarGroup(mentionedUsers: CommentMentionModel[]) {
		const avatars: AvatarModel[] = mentionedUsers.map((user) => ({
			imageUrl: user.mentionedUserProfileImageUrl,
			userName: user.mentionedUserName,
		}));
		return avatars;
	}

	onAdd() {
		this.addEmitter.emit(this.customFormControl.value || '');
	}
}
