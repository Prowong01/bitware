import { Component, signal, ViewChild } from '@angular/core';
import { CommunicationService } from '../../core/services/communication.service';
import { Tab } from '../../shared/components/layout/tab/tab';
import { Button } from '../../shared/components/ui-elements/button/button';
import { ItemCategory } from './item-category/item-category';
import { ItemListing } from './item-listing/item-listing';
import { PopupService } from '../../shared/services/popup.service';
import { AddCategory } from './add-category/add-category';
import { AddItem } from './add-item/add-item';
import { BreakpointService } from '../../shared/services/breakpoint.service';

@Component({
	selector: 'app-inventory',
	imports: [Tab, Button, ItemCategory, ItemListing],
	templateUrl: './inventory.html',
	styleUrl: './inventory.scss',
})
export class Inventory {
	// ==================== Route & State ====================
	@ViewChild('categoryComponent') categoryComponent!: ItemCategory;
	@ViewChild('listingComponent') listingComponent!: ItemListing;
	protected title = 'Inventory';
	tabNames = ['Item Category', 'Item Listing'];
	selectedTab = signal(0);

	// ==================== UI State ====================
	showCategoryFilter = false;
	showListingFilter = false;
	isLg = signal(false);

	// ==================== Subscriptions ====================
	breakpointSubscription: any;

	constructor(
		private communicationService: CommunicationService,
		private popupService: PopupService,
		private breakpointService: BreakpointService
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		this.communicationService.passCurrentMenuItem(this.title);

		this.breakpointSubscription = this.breakpointService.isLg$.subscribe((isLg) => {
			this.isLg.set(isLg);
		});
	}

	ngOnDestroy() {
		if (this.breakpointSubscription) {
			this.breakpointSubscription.unsubscribe();
		}
	}

	// ==================== Action Handlers ====================
	onSelectTab(tabIndex: number) {
		this.selectedTab.set(tabIndex);
	}

	toggleFilter() {
		if (this.selectedTab() === 0) {
			this.showCategoryFilter = !this.showCategoryFilter;
		} else {
			this.showListingFilter = !this.showListingFilter;
		}
	}

	export() {
		if (this.selectedTab() === 0) {
			this.categoryComponent.export();
		} else {
			this.listingComponent.export();
		}
	}

	importFromExcel(event: any) {
		const file = event.target.files[0];
		if (this.selectedTab() === 0) {
			this.categoryComponent.importFromExcel(file);
		} else {
			this.listingComponent.importFromExcel(file);
		}
		event.target.value = '';
	}

	downloadTemplate() {
		if (this.selectedTab() === 0) {
			this.categoryComponent.downloadTemplate();
		} else {
			this.listingComponent.downloadTemplate();
		}
	}

	// ==================== Popup Handlers ====================
	openCreatePopup() {
		let popup: any;

		if (this.selectedTab() === 0) {
			popup = this.popupService.openCustom(AddCategory);
		} else {
			popup = this.popupService.openCustom(AddItem);
		}

		popup.result.then((result: any) => {
			if (result) {
				if (this.selectedTab() === 0) {
					this.categoryComponent.fetchData();
				} else {
					this.listingComponent.fetchData();
				}
			}
		});
	}
}
