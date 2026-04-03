import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import {
	BulkDeleteCatalogueRequestModel,
	BulkDeleteCatalogueResponseModel,
	CreateCatalogueRequestModel,
	CreateCatalogueResponseModel,
	CreateVendorFeedbackRequestModel,
	CreateVendorFeedbackResponseModel,
	CreateVendorSupplierRequestModel,
	CreateVendorSupplierResponseModel,
	GetCatalogueListingRequestModel,
	GetCatalogueListingResponseModel,
	GetCatalogueResponseModel,
	GetVendorFeedbackListRequestModel,
	GetVendorFeedbackListResponseModel,
	GetVendorSupplierListingRequestModel,
	GetVendorSupplierListingResponseModel,
	GetVendorSupplierResponseModel,
	UpdateCatalogueRequestModel,
	UpdateCatalogueResponseModel,
	UpdateVendorSupplierRequestModel,
	UpdateVendorSupplierResponseModel,
} from '../../models/vendor-supplier/vendor-supplier-model';
import { map, Observable } from 'rxjs';
import { ListingModel, StandardResponseModel } from '../../models/base.model';
import { convertModelToFormData, convertModelToHttpParams } from '../../utils/params-util';
import { GetInventoryCategoryResponseModel } from '../../models/inventory/inventory-model';

@Injectable({
	providedIn: 'root',
})
export class VendorSupplierService {
	private route = environment.apiServer + '/vendor-supplier';
	private feedbackRoute = environment.apiServer + '/vendor-feedback';
	private catalogueRoute = environment.apiServer + '/catalogue';

	constructor(private http: HttpClient) {}

	getVendorsSuppliers(
		model: GetVendorSupplierListingRequestModel
	): Observable<ListingModel<GetVendorSupplierListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<GetVendorSupplierListingResponseModel>>>(this.route, {
				params,
			})
			.pipe(map((response) => response.result));
	}

	getAllVendorSuppliers(): Observable<GetVendorSupplierListingResponseModel[]> {
		return this.http
			.get<StandardResponseModel<GetVendorSupplierListingResponseModel[]>>(`${this.route}/all`)
			.pipe(map((response) => response.result));
	}

	createVendorSupplier(
		model: CreateVendorSupplierRequestModel
	): Observable<CreateVendorSupplierResponseModel> {
		return this.http
			.post<StandardResponseModel<CreateVendorSupplierResponseModel>>(this.route, model)
			.pipe(map((response) => response.result));
	}

	updateVendorSupplierById(
		id: string,
		model: UpdateVendorSupplierRequestModel
	): Observable<UpdateVendorSupplierResponseModel> {
		return (
			this.http
				// .put<StandardResponseModel<UpdateVendorSupplierResponseModel>>(`${this.route}/${id}`, model)
				.put<StandardResponseModel<UpdateVendorSupplierResponseModel>>(`${this.route}`, model)
				.pipe(map((response) => response.result))
		);
	}

	getVendorSupplierById(id: string): Observable<GetVendorSupplierResponseModel> {
		return this.http
			.get<StandardResponseModel<GetVendorSupplierResponseModel>>(`${this.route}/${id}`)
			.pipe(map((response) => response.result));
	}

	deleteVendorSupplierById(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(`${this.route}/${id}`)
			.pipe(map((response) => response.result));
	}

	exportVendorsSuppliers(model: GetVendorSupplierListingRequestModel): Observable<File> {
		return this.http
			.post(`${this.route}/export`, model, { responseType: 'blob' })
			.pipe(map((response) => response as File));
	}

	createVendorFeedback(
		model: CreateVendorFeedbackRequestModel
	): Observable<CreateVendorFeedbackResponseModel> {
		return this.http
			.post<StandardResponseModel<CreateVendorFeedbackResponseModel>>(this.feedbackRoute, model)
			.pipe(map((response) => response.result));
	}

	getVendorFeedbackList(
		model: GetVendorFeedbackListRequestModel
	): Observable<GetVendorFeedbackListResponseModel[]> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<GetVendorFeedbackListResponseModel[]>>(this.feedbackRoute, {
				params,
			})
			.pipe(map((response) => response.result));
	}

	getCatalogues(
		model: GetCatalogueListingRequestModel
	): Observable<ListingModel<GetCatalogueListingResponseModel>> {
		const params = convertModelToHttpParams(model);
		return this.http
			.get<StandardResponseModel<ListingModel<GetCatalogueListingResponseModel>>>(
				`${this.catalogueRoute}`,
				{
					params,
				}
			)
			.pipe(map((response) => response.result));
	}

	getCatalogueById(id: string): Observable<GetCatalogueResponseModel> {
		return this.http
			.get<StandardResponseModel<GetCatalogueResponseModel>>(`${this.catalogueRoute}/${id}`)
			.pipe(map((response) => response.result));
	}

	createCatalogue(model: CreateCatalogueRequestModel): Observable<CreateCatalogueResponseModel> {
		const formData = convertModelToFormData(model);

		return this.http
			.post<StandardResponseModel<CreateCatalogueResponseModel>>(`${this.catalogueRoute}`, formData)
			.pipe(map((response) => response.result));
	}

	updateCatalogueById(
		id: string,
		model: UpdateCatalogueRequestModel
	): Observable<UpdateCatalogueResponseModel> {
		const formData = convertModelToFormData(model);
		return this.http
			.put<StandardResponseModel<CreateCatalogueResponseModel>>(`${this.catalogueRoute}`, formData)
			.pipe(map((response) => response.result));
	}

	deleteCatalogueById(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(`${this.catalogueRoute}/${id}`)
			.pipe(map((response) => response.result));
	}

	bulkDeleteCatalogues(
		model: BulkDeleteCatalogueRequestModel
	): Observable<BulkDeleteCatalogueResponseModel> {
		return this.http
			.delete<StandardResponseModel<BulkDeleteCatalogueResponseModel>>(
				`${this.catalogueRoute}/bulk`,
				{
					body: model,
				}
			)
			.pipe(map((response) => response.result));
	}

	getVendorCategories(vendorId: string) {
		return this.http
			.get<StandardResponseModel<GetInventoryCategoryResponseModel[]>>(
				`${this.route}/${vendorId}/categories`
			)
			.pipe(map((response) => response.result));
	}
}
