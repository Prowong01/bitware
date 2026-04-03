import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MenuItemModel } from '../../../../core/models/menu/menu-item';

@Component({
	selector: 'app-menu-item',
	imports: [],
	templateUrl: './menu-item.html',
	styleUrl: './menu-item.scss',
})
export class MenuItem {
	@Input() menuItem: MenuItemModel;
	@Input() activeMenuItem: string = '';
	@Output() clickEmitter = new EventEmitter<MenuItemModel>();
}
