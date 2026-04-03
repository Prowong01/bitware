export class UserProfile {
	id: string;
	email: string;
	fullName: string;
	identityNo?: string;
	phoneNumber: string;
	companyName: string;
	profileAttachmentId?: string;
	profileAttachmentUrl?: string;
	createdAt: string;
}

export class UpdateUserProfileRequestModel {
	profileAttachmentId?: string;
	fullName: string;
	identityNo?: string;
	phoneNumber: string;
}
