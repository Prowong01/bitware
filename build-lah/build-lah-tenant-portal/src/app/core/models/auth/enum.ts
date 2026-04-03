export enum DeviceType {
	None = 0,
	IOS = 1,
	Android = 2,
	Web = 3,
}

export enum oAuthType {
	Facebook = 1,
	Twitter = 2,
	Google = 3,
	Apple = 4,
	AzureAd = 5,
}

export enum PoolCategory {
	Freelancer = 0,
	Pro = 1,
}

export const PoolCategoryDescription = {
	[PoolCategory.Freelancer]: 'Freelancer',
	[PoolCategory.Pro]: 'Pro',
};
