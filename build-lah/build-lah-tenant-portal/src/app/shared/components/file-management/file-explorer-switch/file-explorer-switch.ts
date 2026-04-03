import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'app-file-explorer-switch',
	imports: [CommonModule],
	templateUrl: './file-explorer-switch.html',
	styleUrl: './file-explorer-switch.scss',
})
export class FileExplorerSwitch {
	@Input() currentView: 'grid' | 'list' = 'grid';
	@Output() switchView = new EventEmitter<'grid' | 'list'>();
	selectView(view: 'grid' | 'list') {
		this.currentView = view;
		this.switchView.emit(view);
	}
}
