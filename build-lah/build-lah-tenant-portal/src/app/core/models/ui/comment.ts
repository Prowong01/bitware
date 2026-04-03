export interface CommentModel {
	id: string;
	authorName: string;
	authorProfileImageUrl: string | null;
	content: string;
	createdAt: Date;
	mentionedUsers?: CommentMentionModel[];
}

export interface CommentMentionModel {
	mentionedUserName: string;
	mentionedUserProfileImageUrl: string | null;
}
