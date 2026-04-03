import { AsyncPipe, CommonModule, isPlatformBrowser } from '@angular/common';
import {
	ChangeDetectorRef,
	Component,
	Inject,
	Input,
	PLATFORM_ID,
	signal,
	SimpleChanges,
	WritableSignal,
} from '@angular/core';
import { FormControl, FormsModule } from '@angular/forms';
import { FileNode } from '../../../../core/models/ui/file-explorer';
import { AttachmentService } from '../../../../core/services/api/attachment.service';
import { forkJoin, Subscription } from 'rxjs';
import {
	BreadcrumbItemModel,
	GetFolderContentsRequestModel,
} from '../../../../core/models/attachment/attachment-model';
import { ErrorService } from '../../../../core/services/error.service';
import {
	AttachmentContentCategory,
	AttachmentModule,
	AttachmentSubModule,
} from '../../../../core/models/attachment/enum';
import { FileNodeType, SortOrder, TableColumnType } from '../../../../core/models/ui/enum';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { PopupService } from '../../../services/popup.service';
import { UpdateFolder } from '../update-folder/update-folder';
import { DeleteFolder } from '../delete-folder/delete-folder';
import { DeleteAttachment } from '../delete-attachment/delete-attachment';
import { BulkDelete } from '../bulk-delete/bulk-delete';
import { MoveAttachment } from '../move-attachment/move-attachment';
import { MoveFolder } from '../move-folder/move-folder';
import { BulkMove } from '../bulk-move/bulk-move';
import { generatePdfThumbnail } from '../../../../core/utils/thumbnail-util';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer } from '@angular/platform-browser';
import { TableHeader } from '../../../../core/models/ui/table';
import { FileSizePipe } from '../../../../core/pipes/file-size-pipe';
import { CustomDatePipe } from '../../../../core/pipes/custom-date-pipe';
import { DATE_FORMATS } from '../../../../core/constants/general.constants';
import { RenameFile } from '../rename-file/rename-file';

@Component({
	selector: 'app-file-explorer',
	imports: [FormsModule, NgbDropdownModule, FileSizePipe, CustomDatePipe, CommonModule],
	templateUrl: './file-explorer.html',
	styleUrl: './file-explorer.scss',
})
export class FileExplorer {
	@Input() viewMode: 'list' | 'grid' = 'grid';
	@Input() isFolderAllowed: boolean = true;
	@Input() isPinAllowed: boolean = true;
	@Input() module: AttachmentModule | null = null;
	@Input() subModule: AttachmentSubModule | null = null;
	@Input() referenceId: string | null = null;
	@Input() contentCategory: AttachmentContentCategory | null = null;
	@Input() searchString: FormControl<string> = new FormControl('');
	@Input() isEditAllowed: boolean = true;
	@Input() isClickActionAllowed: boolean = false;
	@Input() withinOffcanvas: boolean = false;
	@Input() clickAction: (attachmentId: string) => void = (attachmentId: string) => {};

	folderId: string | null = null;
	activeFileNodes: WritableSignal<FileNode[]> = signal([]);
	selectedFileNodes: WritableSignal<FileNode[]> = signal([]);
	parentFolderId: string | null = null;
	searchSubscription: Subscription;
	breadcrumbItems: any[] = [];
	// caretUpMarkup: WritableSignal<string | null> = signal(null);
	// caretDownMarkup: WritableSignal<string | null> = signal(null);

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

	SortOrder = SortOrder;
	DATE_FORMATS = DATE_FORMATS;

	constructor(
		@Inject(PLATFORM_ID) private platformId: Object,
		private cdr: ChangeDetectorRef,
		private attachmentService: AttachmentService,
		private errorService: ErrorService,
		private popupService: PopupService,
		private http: HttpClient,
		private sanitizer: DomSanitizer
	) {}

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

		if (changes && Object.keys(changes).includes('referenceId')) {
			this.fetchData();
		}
	}

	ngOnDestroy() {
		this.searchSubscription?.unsubscribe();
	}

	// setIconPath() {
	// 	const caretUpIconPath = 'assets/images/caret-up-full.svg';
	// 	const caretDownIconPath = 'assets/images/caret-down-full.svg';

	// 	this.http.get(caretUpIconPath, { responseType: 'text' }).subscribe((svg) => {
	// 		this.caretUpMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg) as string);
	// 	});

	// 	this.http.get(caretDownIconPath, { responseType: 'text' }).subscribe((svg) => {
	// 		this.caretDownMarkup.set(this.sanitizer.bypassSecurityTrustHtml(svg) as string);
	// 	});
	// }

	fetchData(isAllChecked: boolean = false) {
		const model: GetFolderContentsRequestModel = {
			folderId: this.folderId || undefined,
			referenceId: this.referenceId || undefined,
			module: this.module || undefined,
			subModule: this.subModule || undefined,
			contentCategory: this.contentCategory || undefined,
			keywords: this.searchString.value || undefined,
			orderBy: '',
			isOrderByDesc: false,
			skip: null,
			take: null,
			currentPage: 1,
		};

		this.attachmentService.getFolderContents(model).subscribe({
			next: (response) => {
				const files: FileNode[] = response.files.map((file) => {
					const type =
						file.contentCategory == AttachmentContentCategory.Photos
							? FileNodeType.Image
							: FileNodeType.Document;
					return {
						id: file.id,
						name: file.displayName,
						type: type,
						size: file.fileSize,
						downloadUrl: file.downloadUrl,
						displayUrl: file.displayUrl,
						createdAt: file.createdAt,
						createdByName: file.createdByName,
						checked: isAllChecked,
						isPinned: file.isPinned,
					};
				});

				let pinnedFiles: FileNode[] = [];

				if (response.pinnedFromSubfolders) {
					pinnedFiles = response.pinnedFromSubfolders?.map((file) => {
						const type =
							file.contentCategory == AttachmentContentCategory.Photos
								? FileNodeType.Image
								: FileNodeType.Document;
						return {
							id: file.id,
							name: file.displayName,
							type: type,
							size: file.fileSize,
							downloadUrl: file.downloadUrl,
							displayUrl: file.displayUrl,
							createdAt: file.createdAt,
							createdByName: file.createdByName,
							checked: isAllChecked,
							isPinned: file.isPinned,
						};
					});
				}

				const folders: FileNode[] = response.folders.map((folder) => {
					return {
						id: folder.id,
						name: folder.name,
						type: FileNodeType.Folder,
						createdAt: folder.createdAt,
						checked: isAllChecked,
					};
				});

				const allNodes = [...pinnedFiles, ...folders, ...files];
				allNodes.sort((a, b) => {
					// Pinned files first
					// Then name;
					if ((b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0) !== 0) {
						return (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0);
					}
					return a.name.localeCompare(b.name);
				});
				this.activeFileNodes.set(allNodes);

				this.parentFolderId = response.currentFolder?.parentFolderId || null;

				if (this.contentCategory == AttachmentContentCategory.Documents) {
					this.activeFileNodes().forEach(async (node) => {
						if (node.type == FileNodeType.Document) {
							const thumbnail = await generatePdfThumbnail(node.name, node.displayUrl!);
							if (thumbnail) {
								node.displayUrl = thumbnail;
								this.cdr.detectChanges();
							}
						}
					});
				}

				this.breadcrumbItems = response.breadcrumbs.map((crumb) => {
					return {
						name: crumb.name,
						id: crumb.id,
						isRoot: crumb.isRoot,
						isActive: (!this.folderId && crumb.isRoot) || crumb.id === this.folderId,
					};
				});

				this.cdr.detectChanges();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	openFolder(node: FileNode) {
		if (node.type !== FileNodeType.Folder) return;
		this.folderId = node.id;

		this.clearFileNodes();

		this.fetchData(node.checked);
	}

	redirectToFolder(item: BreadcrumbItemModel) {
		if (item.id === this.folderId) return;
		this.folderId = item.id || null;
		this.fetchData();
	}

	goBack() {
		if (!this.parentFolderId) return;

		this.folderId = this.parentFolderId;
		this.fetchData();
	}

	toggleFileSelection(file: FileNode, isChecked: boolean) {
		file.checked = isChecked;

		this.selectedFileNodes.set(this.activeFileNodes().filter((file) => file.checked));
	}

	clearFileNodes() {
		this.activeFileNodes().forEach((file) => {
			this.toggleFileSelection(file, false);
		});
		this.selectedFileNodes.set([]);
	}

	openEditFolderPopup(folderId: string) {
		const popup = this.popupService.openCustom(UpdateFolder);
		popup.componentInstance.folderId = folderId;
		popup.result.then((result) => {
			if (result === 'delete') {
				this.openDeleteFolderPopup(folderId);
			} else if (result) {
				this.fetchData();
			}
		});
	}

	openDeleteFolderPopup(folderId: string) {
		const popup = this.popupService.openCustom(DeleteFolder);
		popup.componentInstance.folderId = folderId;
		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	openRenameAttachmentPopup(attachmentId: string, currentName: string) {
		const popup = this.popupService.openCustom(RenameFile);
		popup.componentInstance.attachmentId = attachmentId;
		popup.componentInstance.currentName = currentName || '';
		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	openDeleteAttachmentPopup(attachmentId: string) {
		const popup = this.popupService.openCustom(DeleteAttachment);
		popup.componentInstance.attachmentId = attachmentId;
		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	openMoveAttachmentPopup(attachmentId: string) {
		const popup = this.popupService.openCustom(MoveAttachment);
		popup.componentInstance.attachmentId = attachmentId;
		popup.componentInstance.currentFolderId = this.folderId;
		popup.componentInstance.referenceId = this.referenceId;
		popup.componentInstance.module = this.module;
		popup.componentInstance.subModule = this.subModule;
		popup.componentInstance.activeNodes = this.activeFileNodes();
		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	openMoveFolderPopup(folderId: string) {
		const popup = this.popupService.openCustom(MoveFolder);
		popup.componentInstance.folderId = folderId;
		popup.componentInstance.currentFolderId = this.folderId;
		popup.componentInstance.referenceId = this.referenceId;
		popup.componentInstance.module = this.module;
		popup.componentInstance.subModule = this.subModule;
		popup.componentInstance.activeNodes = this.activeFileNodes();
		popup.result.then((result) => {
			if (result) {
				this.fetchData();
			}
		});
	}

	openBulkDeleteAttachmentsPopup() {
		const popup = this.popupService.openCustom(BulkDelete);
		popup.componentInstance.selectedNodes = this.selectedFileNodes();
		popup.result.then((result) => {
			if (result) {
				this.clearFileNodes();
				this.fetchData();
			}
		});
	}

	openBulkMoveAttachmentsPopup() {
		const popup = this.popupService.openCustom(BulkMove);
		popup.componentInstance.selectedNodes = this.selectedFileNodes();
		popup.componentInstance.currentFolderId = this.folderId;
		popup.componentInstance.currentFolderId = this.folderId;
		popup.componentInstance.referenceId = this.referenceId;
		popup.componentInstance.module = this.module;
		popup.componentInstance.subModule = this.subModule;
		popup.componentInstance.activeNodes = this.activeFileNodes();
		popup.result.then((result) => {
			if (result) {
				this.clearFileNodes();
				this.fetchData();
			}
		});
	}

	// sort(header: TableHeader) {}

	download(url: string) {
		window.open(url, '_blank');
	}

	togglePin(attachmentId: string) {
		this.attachmentService.pinAttachment(attachmentId).subscribe({
			next: (response) => {
				this.fetchData();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}
}
