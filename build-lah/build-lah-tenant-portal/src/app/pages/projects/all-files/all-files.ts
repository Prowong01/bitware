import { Component, Input, ViewChild } from '@angular/core';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { FileExplorerSwitch } from '../../../shared/components/file-management/file-explorer-switch/file-explorer-switch';
import { Button } from '../../../shared/components/ui-elements/button/button';
import { FormControl } from '@angular/forms';
import { FormInputType } from '../../../core/models/ui/enum';
import { PopupService } from '../../../shared/services/popup.service';
import {
	AttachmentContentCategory,
	AttachmentModule,
	AttachmentSubModule,
} from '../../../core/models/attachment/enum';
import { AddAttachment } from '../../../shared/components/file-management/add-attachment/add-attachment';
import { CreateFolder } from '../../../shared/components/file-management/create-folder/create-folder';
import { FileExplorer } from '../../../shared/components/file-management/file-explorer/file-explorer';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { ProjectDetailResponseModel } from '../../../core/models/project/project-model';
import { OffcanvasService } from '../../../shared/services/offcanvas.service';
import { ProjectAttachmentDetails } from '../project-attachment-details/project-attachment-details';

@Component({
	selector: 'app-all-files',
	imports: [FormInput, FileExplorerSwitch, Button, FileExplorer, NgbDropdownModule],
	templateUrl: './all-files.html',
	styleUrl: './all-files.scss',
})
export class AllFiles {
	@Input() projectId: string | null = null;
	@Input() project: ProjectDetailResponseModel | null = null;
	@ViewChild('fileExplorer') fileExplorer: FileExplorer;

	searchTerm: FormControl = new FormControl('');
	view: 'grid' | 'list' = 'grid';

	FormInputType = FormInputType;
	AttachmentModule = AttachmentModule;
	AttachmentSubModule = AttachmentSubModule;

	constructor(private popupService: PopupService, private offcanvasService: OffcanvasService) {}

	switchView(view: 'grid' | 'list') {
		this.view = view;
	}

	openCreatePopup(subModule?: AttachmentSubModule) {
		const popup = this.popupService.openCustom(AddAttachment);
		popup.componentInstance.referenceId = this.projectId;
		popup.componentInstance.module = AttachmentModule.Project;

		if (subModule) {
			popup.componentInstance.subModule = subModule;
		}
		popup.componentInstance.multipleFiles = true;
		popup.componentInstance.parentFolderId = this.fileExplorer.folderId;
		popup.result.then((result: any) => {
			if (result) {
				this.fileExplorer.fetchData();
			}
		});
	}

	openCreateFolderPopup() {
		const popup = this.popupService.openCustom(CreateFolder);
		popup.componentInstance.referenceId = this.projectId;
		popup.componentInstance.module = AttachmentModule.Project;
		popup.componentInstance.parentFolderId = this.fileExplorer.folderId;
		popup.result.then((result: any) => {
			if (result) {
				this.fileExplorer.fetchData();
			}
		});
	}

	openProjectAttachment(attachmentId: string) {
		const offcanvas = this.offcanvasService.open(ProjectAttachmentDetails);
		offcanvas.componentInstance.attachmentId = attachmentId;
	}
}
