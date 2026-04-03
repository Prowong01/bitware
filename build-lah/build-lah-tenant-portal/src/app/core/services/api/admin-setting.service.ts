import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { StandardResponseModel } from '../../models/base.model';
import {
	CompanyBankDetailsListingResponseModel,
	CompanyBankDetailsResponseModel,
	CompanyProfileResponseModel,
	CreateCompanyBankDetailsRequestModel,
	DocumentPrefixSettingsResponseModel,
	UpdateCompanyBankDetailsRequestModel,
	UpdateCompanyProfileRequestModel,
	UpdateDocumentPrefixSettingsRequestModel,
} from '../../models/tenant/tenant-model';

@Injectable({
	providedIn: 'root',
})
export class AdminSettingService {
	private route = environment.apiServer + '/admin-settings';

	constructor(private http: HttpClient) {}

	getCompanyProfile(): Observable<CompanyProfileResponseModel> {
		return this.http.get(this.route + '/company-profile').pipe(
			map((response: StandardResponseModel<CompanyProfileResponseModel>) => {
				return response.result;
			})
		);
	}

	updateCompanyProfile(
		model: UpdateCompanyProfileRequestModel
	): Observable<CompanyProfileResponseModel> {
		return this.http.put(this.route + '/company-profile', model).pipe(
			map((response: StandardResponseModel<CompanyProfileResponseModel>) => {
				return response.result;
			})
		);
	}

	getCompanyBankDetailsListing(): Observable<CompanyBankDetailsListingResponseModel[]> {
		return this.http.get(this.route + '/company-bank-details').pipe(
			map((response: StandardResponseModel<CompanyBankDetailsListingResponseModel[]>) => {
				return response.result;
			})
		);
	}

	getCompanyBankDetailsById(id: string): Observable<CompanyBankDetailsResponseModel> {
		return this.http.get(this.route + '/company-bank-details/' + id).pipe(
			map((response: StandardResponseModel<CompanyBankDetailsResponseModel>) => {
				return response.result;
			})
		);
	}

	createCompanyBankDetails(
		model: CreateCompanyBankDetailsRequestModel
	): Observable<CompanyBankDetailsResponseModel> {
		return this.http.post(this.route + '/company-bank-details', model).pipe(
			map((response: StandardResponseModel<CompanyBankDetailsResponseModel>) => {
				return response.result;
			})
		);
	}

	updateCompanyBankDetails(
		id: string,
		model: UpdateCompanyBankDetailsRequestModel
	): Observable<CompanyBankDetailsResponseModel> {
		return this.http.put(this.route + '/company-bank-details/' + id, model).pipe(
			map((response: StandardResponseModel<CompanyBankDetailsResponseModel>) => {
				return response.result;
			})
		);
	}

	deleteCompanyBankDetails(id: string): Observable<boolean> {
		return this.http.delete(this.route + '/company-bank-details/' + id).pipe(
			map((response: StandardResponseModel<boolean>) => {
				return response.result;
			})
		);
	}

	markCompanyBankDetailsAsPrimary(id: string): Observable<CompanyBankDetailsResponseModel> {
		return this.http.post(this.route + '/company-bank-details/' + id + '/mark-as-default', {}).pipe(
			map((response: StandardResponseModel<CompanyBankDetailsResponseModel>) => {
				return response.result;
			})
		);
	}

	getDocumentPrefixSettings(): Observable<DocumentPrefixSettingsResponseModel> {
		return this.http
			.get<StandardResponseModel<DocumentPrefixSettingsResponseModel>>(
				`${this.route}/document-prefix-settings`
			)
			.pipe(map((response) => response.result));
	}

	updateDocumentPrefixSettings(
		model: UpdateDocumentPrefixSettingsRequestModel
	): Observable<DocumentPrefixSettingsResponseModel> {
		return this.http
			.put<StandardResponseModel<DocumentPrefixSettingsResponseModel>>(
				`${this.route}/document-prefix-settings`,
				model
			)
			.pipe(map((response) => response.result));
	}
}
