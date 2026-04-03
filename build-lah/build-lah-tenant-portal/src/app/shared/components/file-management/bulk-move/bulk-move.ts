import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { PopupHeader } from '../../layout/popup-header/popup-header';
import { FormInput } from '../../forms/form-input/form-input';
import { PopupFooter } from '../../layout/popup-footer/popup-footer';
import { FileNode } from '../../../../core/models/ui/file-explorer';
import { AttachmentModule, AttachmentSubModule } from '../../../../core/models/attachment/enum';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
	BulkMoveAttachmentsRequestModel,
	FolderTreeNodeModel,
	GetFolderTreeRequestModel,
	MoveFolderRequestModel,
} from '../../../../core/models/attachment/attachment-model';
import { DropdownMenuOption } from '../../../../core/models/ui/dropdown-menu';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { AttachmentService } from '../../../../core/services/api/attachment.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ErrorService } from '../../../../core/services/error.service';
import { forkJoin } from 'rxjs';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-bulk-move',
	imports: [PopupHeader, FormInput, PopupFooter, ReactiveFormsModule],
	templateUrl: './bulk-move.html',
	styleUrl: './bulk-move.scss',
})
export class BulkMove {
	@Input() selectedNodes: FileNode[] = [];
	@Input() currentFolderId: string | null = null;
	@Input() referenceId: string | null = null;
	@Input() module: AttachmentModule | null = null;
	@Input() subModule: AttachmentSubModule | null = null;
	@Input() activeNodes: FileNode[] = [];

	form: FormGroup;
	folderTree: FolderTreeNodeModel[] = [];
	folderDropdownOptions: DropdownMenuOption[] = [];
	folderMap: Map<string, string> = new Map();
	showFormError: boolean = false;
	isLoading: boolean = false;

	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	constructor(
		private attachmentService: AttachmentService,
		private activeModal: NgbActiveModal,
		private errorService: ErrorService,
		private formBuilder: FormBuilder,
		private cdr: ChangeDetectorRef
	) {}

	ngOnInit() {
		this.form = this.formBuilder.group({
			folderId: [null],
		});

		this.fetchData();
	}

	fetchData() {
		const model: GetFolderTreeRequestModel = {
			referenceId: this.referenceId || '',
			module: this.module || AttachmentModule.Lead,
			subModule: this.subModule || undefined,
		};
		this.attachmentService.getFolderTree(model).subscribe({
			next: (res) => {
				this.folderTree = res;

				this.setupDropdownOptions();
			},
			error: (error) => {
				this.errorService.showError(error);
			},
		});
	}

	setupDropdownOptions() {
		let dropdownOptions: DropdownMenuOption[] = [
			{
				label: 'Root Folder',
				value: null,
			},
		];

		const traverse = (nodes: FolderTreeNodeModel[]) => {
			for (let node of nodes) {
				if (!this.folderMap.has(node.id)) {
					this.folderMap.set(node.id, node.name);
				}

				if (
					this.selectedNodes.some((node) => node.type == 'folder') &&
					node.parentFolderId == this.currentFolderId
				) {
					continue;
				}

				dropdownOptions.push({
					label: node.name,
					value: node.id,
				});

				if (node.children && node.children.length > 0) {
					traverse(node.children);
				}
			}
		};

		traverse(this.folderTree);

		this.folderDropdownOptions = dropdownOptions;

		this.cdr.detectChanges();
	}

	onConfirm() {
		this.form.markAllAsTouched();

		if (this.form.invalid) {
			this.showFormError = true;
			this.form.markAllAsDirty();
			return;
		}

		this.isLoading = true;

		const folderId = this.form.get('folderId')?.value || null;

		if (folderId === this.currentFolderId) {
			this.isLoading = false;
			this.activeModal.close(false);
			return;
		}

		const folderModel: MoveFolderRequestModel = {
			targetParentFolderId: folderId,
		};

		const attachmentModel: BulkMoveAttachmentsRequestModel = {
			attachmentIds: this.selectedNodes
				.filter((node) => node.type !== 'folder')
				.map((node) => node.id),
			newFolderId: folderId,
		};

		const apiCalls = [];

		if (attachmentModel.attachmentIds.length > 0) {
			apiCalls.push(this.attachmentService.bulkMoveAttachmentsToFolder(attachmentModel));
		}

		if (this.selectedNodes.some((node) => node.type === 'folder')) {
			for (const node of this.selectedNodes.filter((node) => node.type === 'folder')) {
				apiCalls.push(this.attachmentService.moveFolderToFolder(node.id, folderModel));
			}
		}

		forkJoin(apiCalls)
			.subscribe({
				next: () => {
					this.activeModal.close(true);
				},
				error: (error) => {
					this.errorService.showError(error);
				},
			})
			.add(() => {
				this.isLoading = false;
			});
	}
}
