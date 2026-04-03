import {
	Component,
	Inject,
	Input,
	PLATFORM_ID,
	signal,
	SimpleChanges,
	WritableSignal,
} from '@angular/core';
import { VendorSupplierService } from '../../../core/services/api/vendor-supplier.service';
import {
	GetCatalogueListingRequestModel,
	GetCatalogueListingResponseModel,
} from '../../../core/models/vendor-supplier/vendor-supplier-model';
import { ErrorService } from '../../../core/services/error.service';
import { FileNode } from '../../../core/models/ui/file-explorer';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormsModule } from '@angular/forms';
import { PopupService } from '../../../shared/services/popup.service';
import { DeleteCatalogue } from '../delete-catalogue/delete-catalogue';
import { EditCatalogue } from '../edit-catalogue/edit-catalogue';
import { AddCatalogue } from '../add-catalogue/add-catalogue';
import { AttachmentContentCategory } from '../../../core/models/attachment/enum';
import { FileNodeType, SortOrder, TableColumnType } from '../../../core/models/ui/enum';
import { generatePdfThumbnail } from '../../../core/utils/thumbnail-util';
import { isPlatformBrowser } from '@angular/common';
import { Subscription } from 'rxjs';
import { BulkDeleteCatalogues } from '../bulk-delete-catalogues/bulk-delete-catalogues';
import { CustomDatePipe } from '../../../core/pipes/custom-date-pipe';
import { FileSizePipe } from '../../../core/pipes/file-size-pipe';
import { DATE_FORMATS } from '../../../core/constants/general.constants';
import { TableHeader } from '../../../core/models/ui/table';

@Component({
	selector: 'app-catalogue-explorer',
	imports: [NgbDropdownModule, FormsModule, CustomDatePipe, FileSizePipe],
	templateUrl: './catalogue-explorer.html',
	styleUrl: './catalogue-explorer.scss',
})
export class CatalogueExplorer {
	// ==================== Inputs ====================
	@Input() vendorId: string | null = null;
	@Input() viewMode: 'list' | 'grid' = 'grid';
	@Input() searchString: FormControl<string> = new FormControl('');

	// ==================== Data & State ====================
	data: WritableSignal<GetCatalogueListingResponseModel[]> = signal([]);
	fileNodes: WritableSignal<FileNode[]> = signal([]);
	selectedFileNodes: WritableSignal<FileNode[]> = signal([]);

	// ==================== Subscriptions ====================
	searchSubscription: Subscription;
	dataSubscription: Subscription;

	// ==================== Table State ====================
	headers: TableHeader[] = [
		{
			label: 'Name',
			key: '',
			type: TableColumnType.default,
			sortable: false,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Uploaded By',
			key: 'createdByName',
			type: TableColumnType.default,
			sortable: false,
			sortOrder: SortOrder.none,
		},
		{
			label: 'Uploaded At',
			key: '',
			type: TableColumnType.default,
			sortable: false,
			sortOrder: SortOrder.none,
		},
		{
			label: 'File Size',
			key: '',
			type: TableColumnType.default,
			sortable: false,
			sortOrder: SortOrder.none,
		},
	];

	// ==================== Constants ====================
	DATE_FORMATS = DATE_FORMATS;

	constructor(
		private vendorService: VendorSupplierService,
		private errorService: ErrorService,
		private popupService: PopupService,
		@Inject(PLATFORM_ID) private platformId: Object
	) {}

	// ==================== Lifecycle ====================
	ngOnInit() {
		if (isPlatformBrowser(this.platformId)) {
			this.searchSubscription = this.searchString.valueChanges.subscribe(() => {
				this.fetchData();
			});
		}
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes && Object.keys(changes).length === 1 && changes['viewMode']) {
			return;
		}

		if (isPlatformBrowser(this.platformId)) {
			this.fetchData();
		}
	}

	// ==================== Data Fetching ====================
	fetchData() {
		if (!this.vendorId) return;

		this.dataSubscription?.unsubscribe();

		const model: GetCatalogueListingRequestModel = {
			vendorSupplierId: this.vendorId,
			keywords: this.searchString.value || undefined,
			skip: null,
			take: null,
			orderBy: 'Name',
			isOrderByDesc: false,
			currentPage: 1,
		};

		this.dataSubscription = this.vendorService.getCatalogues(model).subscribe({
			next: async (response) => {
				this.data.set(response.data);

				const fileNodes: FileNode[] = await Promise.all(
					response.data.map(async (catalogue) => ({
						id: catalogue.id,
						name: catalogue.name,
						type:
							catalogue.attachment.contentCategory === AttachmentContentCategory.Photos
								? FileNodeType.Image
								: FileNodeType.Document,
						size: catalogue.attachment.fileSize,
						downloadUrl: catalogue.attachment.downloadUrl,
						displayUrl:
							catalogue.attachment.contentCategory === AttachmentContentCategory.Photos
								? catalogue.attachment.displayUrl
								: await generatePdfThumbnail(
										catalogue.attachment.fileName,
										catalogue.attachment.displayUrl
								  ),
						checked: false,
						createdByName: catalogue.attachment.createdByName,
						createdAt: catalogue.createdAt,
					}))
				);

				this.fileNodes.set(fileNodes);
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	// ==================== Action Handlers ====================
	toggleFileSelection(file: FileNode, isChecked: boolean) {
		file.checked = isChecked;

		this.selectedFileNodes.set(this.fileNodes().filter((file) => file.checked));
	}

	clearFileNodes() {
		this.fileNodes().forEach((file) => {
			this.toggleFileSelection(file, false);
		});
		this.selectedFileNodes.set([]);
	}

	download(url: string) {
		window.open(url, '_blank');
	}

	// ==================== Popup Handlers ====================
	openDeleteCataloguePopup(catalogueId: string) {
		const popup = this.popupService.openCustom(DeleteCatalogue);
		popup.componentInstance.catalogueId = catalogueId;
		popup.result.then((result: any) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	openBulkDeleteCataloguePopup() {
		const popup = this.popupService.openCustom(BulkDeleteCatalogues);
		popup.componentInstance.selectedNodes = this.selectedFileNodes();
		popup.result.then((result: any) => {
			if (result) {
				this.clearFileNodes();
				this.fetchData();
			}
		});
	}

	openEditCataloguePopup(catalogueId: string) {
		const popup = this.popupService.openCustom(EditCatalogue);
		popup.componentInstance.catalogueId = catalogueId;
		popup.result.then((result: any) => {
			if (result == 'delete') {
				this.openDeleteCataloguePopup(catalogueId);
			} else if (result) {
				this.fetchData();
			}
		});
	}

	openCreateCataloguePopup() {
		const popup = this.popupService.openCustom(AddCatalogue);
		popup.componentInstance.vendorId = this.vendorId;
		popup.result.then((result: any) => {
			if (result) {
				this.fetchData();
			}
		});
	}
}
