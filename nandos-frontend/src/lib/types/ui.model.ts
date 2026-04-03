export interface NavItemModel {
	id: number;
	label: string;
	url: string | null;
	order: number;
	isExternal: boolean;
	children?: NavItemModel[];
}

export interface SearchResultModel {
	title: string;
	url: string;
}
