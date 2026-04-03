import { Component, Input, OnDestroy, OnInit, signal, WritableSignal } from '@angular/core';
import { PopupHeader } from '../../../shared/components/layout/popup-header/popup-header';
import { PopupFooter } from '../../../shared/components/layout/popup-footer/popup-footer';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormInput } from '../../../shared/components/forms/form-input/form-input';
import { DropdownMenuOption } from '../../../core/models/ui/dropdown-menu';
import { TenantService } from '../../../core/services/api/tenant.service';
import { getFormControlFromFormGroup } from '../../../core/utils/form-control-util';
import { FormInputType } from '../../../core/models/ui/enum';
import { catchError, finalize, forkJoin, of, Subject, take, takeUntil, tap } from 'rxjs';
import { ProjectService } from '../../../core/services/api/project.service';
import { TenantDropdownModel } from '../../../core/models/tenant/tenant-model';
import { ErrorService } from '../../../core/services/error.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { StorageService } from '../../../core/services/storage.service';

@Component({
	selector: 'app-manage-project-handler',
	imports: [PopupHeader, PopupFooter, FormInput, ReactiveFormsModule],
	templateUrl: './manage-project-handler.html',
	styleUrl: './manage-project-handler.scss',
})
export class ManageProjectHandler implements OnInit, OnDestroy {
	@Input() projectId: string = '';

	//  UI State
	currentUserId: string;
	isLoading: WritableSignal<boolean> = signal(true);
	hasChanges: WritableSignal<boolean> = signal(false);
	projectHandlers: WritableSignal<{ userId: string; fullName: string, isAdmin: boolean }[]> = signal([]);

	// Form
	showFormErrors: WritableSignal<boolean> = signal(false);
	form: FormGroup;
	projectHandlersDropdownOptions: DropdownMenuOption[] = [];
	filteredProjectHandlersDropdownOptions: WritableSignal<DropdownMenuOption[]> = signal([]);
	getFormControlFromFormGroup = getFormControlFromFormGroup;
	FormInputType = FormInputType;

	initialProjectHandlerUserIds: string[] = [];
	projectHandlersUserDetailsMap: Map<string, TenantDropdownModel> = new Map();
	private destroy$ = new Subject<void>();

	constructor(
		private tenantService: TenantService,
		private projectService: ProjectService,
		private formBuilder: FormBuilder,
		private errorService: ErrorService,
		private activeModal: NgbActiveModal,
		private storageService: StorageService
	) {}

	ngOnInit(): void {
		this.currentUserId = this.storageService.userId;
		this.initForm();
		this.fetchProjectHandlers();
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	fetchProjectHandlers() {
		forkJoin([
			this.tenantService.getTenantDropdown(),
			this.projectService.getProjectHandlers(this.projectId),
		])
			.pipe(
				tap(([tenantDropdown, projectHandlers]) => {
					this.projectHandlersDropdownOptions = tenantDropdown.map((tenant) => ({
						label: tenant.fullName,
						value: tenant.id,
					}));
					tenantDropdown.forEach((tenant) => {
						this.projectHandlersUserDetailsMap.set(tenant.id, tenant);
					});

					this.projectHandlers.set(
						projectHandlers.map((handler) => ({
							isAdmin: this.projectHandlersUserDetailsMap.get(handler.userId)?.isAdmin || false,
							userId: handler.userId,
							fullName: handler.userName,
						})),
					);
					this.initialProjectHandlerUserIds = projectHandlers.map((handler) => handler.userId);

					this.filterProjectHandlersDropdownOptions();
				}),
				finalize(() => this.isLoading.set(false)),
				takeUntil(this.destroy$),
			)
			.subscribe();
	}

	initForm(): void {
		this.form = this.formBuilder.group({
			projectHandlerIds: [null],
		});
	}

	updateUiState(): void {
		this.filterProjectHandlersDropdownOptions();
		const projectHandlerIds = this.projectHandlers().map((handler) => handler.userId);
		this.hasChanges.set(
			projectHandlerIds.length !== this.initialProjectHandlerUserIds.length ||
				!projectHandlerIds.every((id) => this.initialProjectHandlerUserIds.includes(id)),
		);
	}

	filterProjectHandlersDropdownOptions(): void {
		this.filteredProjectHandlersDropdownOptions.set(
			this.projectHandlersDropdownOptions.filter(
				(tenant) => !this.projectHandlers().some((handler) => handler.userId === tenant.value),
			),
		);
	}

	handleAddHandlers() {
		if (
			this.form.get('projectHandlerIds')?.value &&
			this.form.get('projectHandlerIds')?.value.length > 0
		) {
			const projectHandlerIds: string[] = this.form.get('projectHandlerIds')?.value;
			projectHandlerIds.forEach((projectHandlerId) => {
				const handlerDetails = this.projectHandlersUserDetailsMap.get(projectHandlerId);
				if (handlerDetails) {
					this.projectHandlers().push({
						userId: handlerDetails.id,
						fullName: handlerDetails.fullName,
						isAdmin: handlerDetails.isAdmin
					});
				}
			});
			this.form.get('projectHandlerIds')?.setValue([], { emitEvent: true });
			this.updateUiState();
		}
	}

	onSubmit(): void {
		if (this.hasChanges()) {
			this.isLoading.set(true);

			this.projectService
				.updateProjectHandlers(this.projectId, {
					projectId: this.projectId,
					handlerUserIds: this.projectHandlers().map((handler) => handler.userId),
				})
				.pipe(
					tap((response) => {
						if (response) {
							this.activeModal.close(true);
						}
					}),
					catchError((error) => {
						this.errorService.showError(error);
						return of(null);
					}),
					finalize(() => this.isLoading.set(false)),
					takeUntil(this.destroy$),
				)
				.subscribe();
		} else {
			this.activeModal.close();
		}
	}

	removeProjectHandler(projectHandlerId: string): void {
		this.projectHandlers.set(
			this.projectHandlers().filter((handler) => handler.userId !== projectHandlerId),
		);
		this.updateUiState();
	}
}
