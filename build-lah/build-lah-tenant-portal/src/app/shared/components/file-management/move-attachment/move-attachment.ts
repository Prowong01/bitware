import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { PopupHeader } from '../../layout/popup-header/popup-header';
import { PopupFooter } from '../../layout/popup-footer/popup-footer';
import { DropdownMenuOption } from '../../../../core/models/ui/dropdown-menu';
import { AttachmentService } from '../../../../core/services/api/attachment.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ErrorService } from '../../../../core/services/error.service';
import { AttachmentModule, AttachmentSubModule } from '../../../../core/models/attachment/enum';
import {
	FolderTreeNodeModel,
	GetFolderTreeRequestModel,
} from '../../../../core/models/attachment/attachment-model';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FileNode } from '../../../../core/models/ui/file-explorer';
import { FormInput } from '../../forms/form-input/form-input';
import { getFormControlFromFormGroup } from '../../../../core/utils/form-control-util';
import { FormInputType } from '../../../../core/models/ui/enum';

@Component({
	selector: 'app-move-attachment',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './move-attachment.html',
	styleUrl: './move-attachment.scss',
})
export class MoveAttachment {
	@Input() attachmentId: string | null = null;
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

		this.attachmentService
			.moveAttachmentToFolder(this.attachmentId, folderId)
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
