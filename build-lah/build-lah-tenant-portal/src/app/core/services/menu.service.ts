import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MenuItemModel } from '../models/menu/menu-item';

@Injectable({
	providedIn: 'root',
})
export class MenuService {
	currentMenu: BehaviorSubject<MenuItemModel[]> = new BehaviorSubject<MenuItemModel[]>(null);

	constructor() {}

	MainMenu: MenuItemModel[] = [
		{
			name: 'Dashboard',
			icon: 'assets/images/dashboard.svg',
			activeIcon: 'assets/images/dashboard-fill-black.svg',
			url: '/dashboard',
		},
		{
			name: 'Calendar',
			icon: 'assets/images/menu-calendar.svg',
			activeIcon: 'assets/images/menu-calendar-fill-black.svg',
			url: '/calendar',
		},
		{
			name: 'Lead & Quotation',
			icon: 'assets/images/files.svg',
			activeIcon: 'assets/images/files-fill-black.svg',
			url: '/leads-quotations',
		},
		{
			name: 'Projects',
			icon: 'assets/images/folders.svg',
			activeIcon: 'assets/images/folders-fill-black.svg',
			url: '/projects',
		},
		{
			name: 'Payment',
			icon: 'assets/images/receipt.svg',
			activeIcon: 'assets/images/receipt-fill-black.svg',
			url: '/payments',
		},
		{
			name: 'Vendor',
			icon: 'assets/images/people.svg',
			activeIcon: 'assets/images/people-fill-black.svg',
			url: '/vendors',
		},
	];

	AdminMainMenu: MenuItemModel[] = [
		{
			name: 'Dashboard',
			icon: 'assets/images/dashboard.svg',
			activeIcon: 'assets/images/dashboard-fill-black.svg',
			url: '/dashboard',
		},
		{
			name: 'Calendar',
			icon: 'assets/images/menu-calendar.svg',
			activeIcon: 'assets/images/menu-calendar-fill-black.svg',
			url: '/calendar',
		},
		{
			name: 'Lead & Quotation',
			icon: 'assets/images/files.svg',
			activeIcon: 'assets/images/files-fill-black.svg',
			url: '/leads-quotations',
			subMenu: [
				{
					name: 'Inventory',
					icon: 'assets/images/package.svg',
					activeIcon: 'assets/images/package-fill-black.svg',
					url: '/inventory',
				},
			],
		},
		{
			name: 'Projects',
			icon: 'assets/images/folders.svg',
			activeIcon: 'assets/images/folders-fill-black.svg',
			url: '/projects',
		},
		{
			name: 'Payment',
			icon: 'assets/images/receipt.svg',
			activeIcon: 'assets/images/receipt-fill-black.svg',
			url: '/payments',
		},
		{
			name: 'Vendor',
			icon: 'assets/images/people.svg',
			activeIcon: 'assets/images/people-fill-black.svg',
			url: '/vendors',
		},
	];

	AdminMenu: MenuItemModel[] = [
		{ name: 'Company Profile', url: '/admin/company-profile' },
		{ name: 'Company Bank Details', url: '/admin/company-bank' },
		{ name: 'Payment Terms', url: '/admin/payment-terms' },
		{ name: 'Admin Settings', url: '/admin/admin-settings' },
	];
}
