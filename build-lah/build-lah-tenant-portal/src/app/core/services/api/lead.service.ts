import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import {
	CreateLeadActivityRequestModel,
	CreateLeadActivityResponseModel,
	CreateLeadRequestModel,
	CreateLeadResponseModel,
	GetLeadActivityListingRequestModel,
	GetLeadActivityListingResponseModel,
	GetLeadActivityResponseModel,
	GetLeadListingRequestModel,
	GetLeadListingResponseModel,
	GetLeadResponseModel,
	TransferLeadRequestModel,
	TransferLeadResponseModel,
	UpdateLeadActivityRequestModel,
	UpdateLeadActivityResponseModel,
	UpdateLeadRequestModel,
} from '../../models/lead/lead-model';
import { map, Observable } from 'rxjs';
import { ListingModel, ListingResponseModel, StandardResponseModel } from '../../models/base.model';
import { convertModelToHttpParams } from '../../utils/params-util';

@Injectable({
	providedIn: 'root',
})
export class LeadService {
	private route = environment.apiServer + '/lead';

	constructor(private http: HttpClient) {}

	createLead(model: CreateLeadRequestModel): Observable<CreateLeadResponseModel> {
		return this.http
			.post<StandardResponseModel<CreateLeadResponseModel>>(this.route, model)
			.pipe(map((response) => response.result));
	}

	getLeads(
		model: GetLeadListingRequestModel
	): Observable<ListingModel<GetLeadListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<GetLeadListingResponseModel>>>(this.route, {
				params,
			})
			.pipe(map((response) => response.result));
	}

	getAllActiveLeads(): Observable<GetLeadListingResponseModel[]> {
		return this.http
			.get<StandardResponseModel<GetLeadListingResponseModel[]>>(`${this.route}/all`)
			.pipe(map((response) => response.result));
	}

	deleteLeadById(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(`${this.route}/${id}`)
			.pipe(map((response) => response.result));
	}

	getLeadById(id: string): Observable<GetLeadResponseModel> {
		return this.http
			.get<StandardResponseModel<GetLeadResponseModel>>(`${this.route}/${id}`)
			.pipe(map((response) => response.result));
	}

	updateLeadById(id: string, model: UpdateLeadRequestModel): Observable<GetLeadResponseModel> {
		return this.http
			.put<StandardResponseModel<GetLeadResponseModel>>(`${this.route}/${id}`, model)
			.pipe(map((response) => response.result));
	}

	getLeadActivitiesByLeadId(
		model: GetLeadActivityListingRequestModel
	): Observable<ListingModel<GetLeadActivityListingResponseModel>> {
		const params = convertModelToHttpParams(model);

		return this.http
			.get<StandardResponseModel<ListingModel<GetLeadActivityListingResponseModel>>>(
				`${this.route}/${model.leadId}/activities`,
				{ params }
			)
			.pipe(map((response) => response.result));
	}

	createLeadActivity(
		leadId: string,
		model: CreateLeadActivityRequestModel
	): Observable<CreateLeadActivityResponseModel> {
		return this.http
			.post<StandardResponseModel<CreateLeadActivityResponseModel>>(
				`${this.route}/${leadId}/activities`,
				model
			)
			.pipe(map((response) => response.result));
	}

	getLeadActivityById(id: string): Observable<GetLeadActivityResponseModel> {
		return this.http
			.get<StandardResponseModel<GetLeadActivityResponseModel>>(`${this.route}/activities/${id}`)
			.pipe(map((response) => response.result));
	}

	deleteLeadActivityById(id: string): Observable<boolean> {
		return this.http
			.delete<StandardResponseModel<boolean>>(`${this.route}/activities/${id}`)
			.pipe(map((response) => response.result));
	}

	updateLeadActivityById(
		id: string,
		model: UpdateLeadActivityRequestModel
	): Observable<UpdateLeadActivityResponseModel> {
		return this.http
			.put<StandardResponseModel<UpdateLeadActivityResponseModel>>(
				`${this.route}/activities/${id}`,
				model
			)
			.pipe(map((response) => response.result));
	}

	exportLeads(model: GetLeadListingRequestModel): Observable<File> {
		return this.http
			.post(`${this.route}/export`, model, { responseType: 'blob' })
			.pipe(map((response) => response as File));
	}

	transferLead(
		leadId: string,
		model: TransferLeadRequestModel
	): Observable<TransferLeadResponseModel> {
		return this.http
			.put<StandardResponseModel<TransferLeadResponseModel>>(
				`${this.route}/${leadId}/transfer`,
				model
			)
			.pipe(map((response) => response.result));
	}
}
