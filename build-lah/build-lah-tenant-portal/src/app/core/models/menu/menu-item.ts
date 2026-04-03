export interface MenuItemModel {
	name: string;
	url?: string;
	icon?: string;
	activeIcon?: string;
	subMenu?: MenuItemModel[];
}
