import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Button } from '../../ui-elements/button/button';

@Component({
	selector: 'app-popup-footer',
	imports: [Button],
	templateUrl: './popup-footer.html',
	styleUrl: './popup-footer.scss',
})
export class PopupFooter {
	@Input() type: 'confirm' | 'create' | 'edit' | 'delete' = 'confirm';
	@Input() confirmLabel: string = 'Confirm';
	@Input() cancelLabel: string = 'Cancel';
	@Input() createLabel: string = 'Save';
	@Input() editLabel: string = 'Save Changes';
	@Input() deleteLabel: string = 'Delete';
	@Input() loading: boolean = false;
	@Output() createEmitter = new EventEmitter<void>();
	@Output() editEmitter = new EventEmitter<void>();
	@Output() openDeleteEmitter = new EventEmitter<void>();
	@Output() deleteEmitter = new EventEmitter<void>();

	constructor(private activeModal: NgbActiveModal) {}

	onCancel() {
		this.activeModal.close(false);
	}

	onConfirm() {
		this.activeModal.close(true);
	}

	onCreate() {
		this.createEmitter.emit();
	}

	onEdit() {
		this.editEmitter.emit();
	}

	onOpenDelete() {
		this.openDeleteEmitter.emit();
	}

	onDelete() {
		this.deleteEmitter.emit();
	}
}
