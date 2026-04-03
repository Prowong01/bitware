import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import {
	BatchUploadCategoryResponse,
	BatchUploadItemResponseModel,
	CreateInventoryCategoryRequestModel,
	CreateInventoryItemRequestModel,
	GetInventoryCategoryListingRequestModel,
	GetInventoryCategoryNameResponseModel,
	GetInventoryCategoryResponseModel,
	GetInventoryItemListingRequestModel,
	GetInventoryItemResponseModel,
	ItemUnitResponseModel,
	UpdateInventoryCategoryRequestModel,
	UpdateInventoryItemRequestModel,
} from '../../models/inventory/inventory-model';
import { map, Observable } from 'rxjs';
import { ListingModel, StandardResponseModel } from '../../models/base.model';
import { convertModelToHttpParams } from '../../utils/params-util';

@Injectable({
	providedIn: 'root',
})
export class InventoryService {
	private route = environment.apiServer + '/inventory';

	constructor(private http: HttpClient) {}

	createInventoryItem(model: CreateInventoryItemRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + '/items', model)
			.pipe(map((response) => response.result));
	}

	getInventoryItems(
		model: GetInventoryItemListingRequestModel
	): Observable<ListingModel<GetInventoryItemResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<GetInventoryItemResponseModel>>>(
				this.route + '/items',
				{ params }
			)
			.pipe(map((response) => response.result));
	}

	getAllInventoryItems(): Observable<GetInventoryItemResponseModel[]> {
		return this.http
			.get<StandardResponseModel<GetInventoryItemResponseModel[]>>(this.route + '/items/all')
			.pipe(map((response) => response.result));
	}

	deleteInventoryItemById(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + '/items/' + id)
			.pipe(map((response) => response.result));
	}

	getInventoryItemById(id: string): Observable<GetInventoryItemResponseModel> {
		return this.http
			.get<StandardResponseModel<GetInventoryItemResponseModel>>(this.route + '/items/' + id)
			.pipe(map((response) => response.result));
	}

	updateInventoryItemById(
		id: string,
		model: UpdateInventoryItemRequestModel
	): Observable<GetInventoryItemResponseModel> {
		return this.http
			.put<StandardResponseModel<GetInventoryItemResponseModel>>(this.route + '/items/' + id, model)
			.pipe(map((response) => response.result));
	}

	exportInventoryItems(model: GetInventoryItemListingRequestModel): Observable<File> {
		return this.http
			.post(`${this.route + '/items/export'}`, model, { responseType: 'blob' })
			.pipe(map((response) => response as File));
	}

	createInventoryCategory(model: CreateInventoryCategoryRequestModel): Observable<boolean> {
		return this.http
			.post<StandardResponseModel<boolean>>(this.route + '/categories', model)
			.pipe(map((response) => response.result));
	}

	getInventoryCategories(
		model: GetInventoryCategoryListingRequestModel
	): Observable<ListingModel<GetInventoryCategoryNameResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<GetInventoryCategoryNameResponseModel>>>(
				this.route + '/categories',
				{ params }
			)
			.pipe(map((response) => response.result));
	}

	getAllInventoryCategories(): Observable<GetInventoryCategoryNameResponseModel[]> {
		return this.http
			.get<StandardResponseModel<GetInventoryCategoryNameResponseModel[]>>(
				this.route + '/categories/all'
			)
			.pipe(map((response) => response.result));
	}

	deleteInventoryCategoryById(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(this.route + '/categories/' + id)
			.pipe(map((response) => response.result));
	}

	getInventoryCategoryById(id: string): Observable<GetInventoryCategoryResponseModel> {
		return this.http
			.get<StandardResponseModel<GetInventoryCategoryResponseModel>>(
				this.route + '/categories/' + id
			)
			.pipe(map((response) => response.result));
	}

	updateInventoryCategoryById(
		id: string,
		model: UpdateInventoryCategoryRequestModel
	): Observable<GetInventoryCategoryResponseModel> {
		return this.http
			.put<StandardResponseModel<GetInventoryCategoryResponseModel>>(
				this.route + '/categories/' + id,
				model
			)
			.pipe(map((response) => response.result));
	}

	exportInventoryCategories(model: GetInventoryCategoryListingRequestModel): Observable<File> {
		return this.http
			.post(`${this.route + '/categories/export'}`, model, {
				responseType: 'blob',
			})
			.pipe(map((response) => response as File));
	}

	downloadItemTemplate(): Observable<File> {
		return this.http
			.get(`${this.route + '/items/template'}`, {
				responseType: 'blob',
			})
			.pipe(map((response) => response as File));
	}

	downloadCategoryTemplate(): Observable<File> {
		return this.http
			.get(`${this.route + '/categories/template'}`, {
				responseType: 'blob',
			})
			.pipe(map((response) => response as File));
	}

	batchUploadInventoryItems(file: File): Observable<BatchUploadItemResponseModel> {
		const formData: FormData = new FormData();
		formData.append('file', file, file.name);
		return this.http
			.post<StandardResponseModel<BatchUploadItemResponseModel>>(
				this.route + '/items/batch-upload',
				formData
			)
			.pipe(map((response) => response.result));
	}

	batchUploadInventoryCategories(file: File): Observable<BatchUploadCategoryResponse> {
		const formData: FormData = new FormData();
		formData.append('file', file, file.name);
		return this.http
			.post<StandardResponseModel<BatchUploadCategoryResponse>>(
				this.route + '/categories/batch-upload',
				formData
			)
			.pipe(map((response) => response.result));
	}

	toggleItemUnit(id: string): Observable<boolean> {
		return this.http
			.put<StandardResponseModel<boolean>>(`${this.route}/item-units/${id}/toggle`, {})
			.pipe(map((response) => response.result));
	}

	getItemUnits(isActive?: boolean): Observable<ItemUnitResponseModel[]> {
		return this.http
			.get<StandardResponseModel<ItemUnitResponseModel[]>>(
				`${this.route}/item-units${isActive !== undefined ? `?isActive=${isActive}` : ''}`
			)
			.pipe(map((response) => response.result));
	}
}
